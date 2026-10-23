import { ref, shallowRef, onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { io, Socket } from 'socket.io-client';
import { telemetryError, telemetryLog } from '@/telemetry/otel-logs';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';
import type {
  ITaskMovedEvent,
  ITaskRelocatedEvent
} from '@/views/TaskBoard/interface/task-location';
import type { TBoardConnectionState } from '@/views/TaskBoard/interface/board-pagination';
import type { IBoardUserAvailabilityEvent } from '@/views/TaskBoard/interface/user-availability';

const BOARD_WS_URL = '/board';
const BOARD_SOCKET_PATH =
  import.meta.env.VITE_BOARD_SOCKET_PATH?.trim() || '/board-api/socket.io';

/**
 * Composable для подключения к WebSocket канбан-доски.
 * Автоматически подписывается на комнату board:{boardId}
 * и вызывает callback'и при событиях.
 */
export function useBoardSocket() {
  const socket = shallowRef<Socket | null>(null);
  const connectionState = ref<TBoardConnectionState>(
    IS_BOARD_SERVICE_ENABLED ? 'connecting' : 'disconnected'
  );
  let currentBoardId: number | null = null;
  let hasConnected = false;
  const connectionRestoredHandlers = new Set<() => void | Promise<void>>();
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  // Старый канал не должен доставлять события после смены или выхода из аккаунта.
  const authStore = useAuthStore();
  watch(() => authStore._sessionRevision, disconnect, { flush: 'sync' });

  /** Повторяет подключение после отказа сервера, для которого Socket.IO не делает автоповтор. */
  function retryConnection(): void {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      socket.value?.connect();
    }, 2000);
  }

  /** Создаёт соединение и отслеживает его состояние для интерфейса доски. */
  function connect(): void {
    // Проверяем до создания Socket.IO Manager с бесконечным reconnect.
    if (!IS_BOARD_SERVICE_ENABLED) return;

    if (socket.value?.connected) return;

    if (socket.value) {
      if (!currentBoardId) return;
      // После выдачи board_token повторно используем сокет вместе с его обработчиками.
      connectionState.value = hasConnected ? 'reconnecting' : 'connecting';
      socket.value.connect();
      return;
    }

    // До первого ответа серверного канала интерфейс показывает состояние подключения.
    connectionState.value = 'connecting';

    socket.value = io(BOARD_WS_URL, {
      path: BOARD_SOCKET_PATH,
      withCredentials: true,
      autoConnect: false,
      // WebSocket не требует закреплять HTTP-polling одной сессии за одним процессом сервера.
      transports: ['websocket', 'polling'],
      tryAllTransports: true,
      // Длительный перезапуск сервиса не должен навсегда отключать realtime.
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000
    });

    socket.value.on('connect', () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = null;
      const isRestoredConnection = hasConnected;
      // Начальное подключение и восстановление различаются для диагностики в консоли.
      if (isRestoredConnection) {
        console.info('[Доска] Связь восстановлена. Обновляем данные…');
      } else {
        console.info('[Доска] Связь с доской установлена.');
      }
      hasConnected = true;
      connectionState.value = 'connected';
      // При реконнекте — заново подписываемся на комнату
      if (currentBoardId) {
        socket.value?.emit('board:join', { boardId: currentBoardId });
      }
    });

    socket.value.on('board:joined', (data: { boardId: number }) => {
      // Сверяем снимок после подписки: изменения между HTTP-загрузкой и join уже могли пройти.
      if (data.boardId === currentBoardId) {
        connectionRestoredHandlers.forEach(handler => void handler());
      }
    });

    socket.value.on('board:resync', () => {
      // Серверный Pub/Sub мог восстановиться без разрыва браузерного WebSocket.
      connectionRestoredHandlers.forEach(handler => void handler());
    });

    socket.value.on('disconnect', reason => {
      if (reason === 'io server disconnect') retryConnection();
      // Клиентский disconnect окончательный, остальные причины допускают автоповтор.
      const isClientDisconnect = reason === 'io client disconnect';
      connectionState.value = isClientDisconnect
        ? 'disconnected'
        : 'reconnecting';
      if (isClientDisconnect) {
        console.info('[Доска] Соединение с доской закрыто.', { reason });
      } else {
        console.warn(
          '[Доска] Связь с доской прервана. Восстанавливаем данные…',
          { reason }
        );
      }
    });

    socket.value.on('connect_error', err => {
      // Передаём только тип сбоя и имя сервиса, без URL или токена сокета.
      telemetryError('websocket.connect_error', err, {
        'socket.service': 'board'
      });

      if (!socket.value?.active) retryConnection();
      console.warn('[Доска] Ошибка подключения к доске.', {
        message: err.message
      });
      // После первого успешного подключения это уже реконнект, а не старт страницы.
      connectionState.value = hasConnected ? 'reconnecting' : 'connecting';
    });

    socket.value.io.on('reconnect_failed', () => {
      // Отдельное событие фиксирует исчерпание автоматических попыток.
      telemetryLog(
        SeverityNumber.ERROR,
        'websocket.reconnect_failed',
        'WebSocket reconnect failed',
        { 'socket.service': 'board' }
      );

      // Консоль сообщает разработчику, что автоматические попытки закончились.
      console.error(
        '[Доска] Связь с доской потеряна. Автоматическое восстановление не удалось.'
      );
      connectionState.value = 'disconnected';
    });
    // Начальные REST-запросы выдают board_token. Подключение до их завершения могло сохранить чужой ERP ID.
    if (currentBoardId) socket.value.connect();
  }

  /** Переключает realtime-подписку на выбранную доску. */
  function joinBoard(boardId: number) {
    if (currentBoardId && currentBoardId !== boardId) {
      leaveBoard();
    }
    currentBoardId = boardId;
    if (!socket.value?.connected) {
      // REST-авторизация уже завершена, поэтому повторное подключение получит board_token.
      connect();
      return;
    }
    socket.value.emit('board:join', { boardId });
  }

  /** Покидает текущую комнату доски без закрытия общего соединения. */
  function leaveBoard() {
    if (currentBoardId) {
      // Отключённый сокет уже покинул серверные комнаты и не должен копить leave-события.
      if (socket.value?.connected) {
        socket.value.emit('board:leave', { boardId: currentBoardId });
      }
      currentBoardId = null;
    }
  }

  /** Подписка на события задач */
  function onUserAvailabilityChanged(
    cb: (data: IBoardUserAvailabilityEvent) => void
  ) {
    socket.value?.on('user:availability', cb);
  }

  function onTaskCreated(cb: (task: any) => void) {
    socket.value?.on('task:created', cb);
  }

  function onTaskUpdated(cb: (task: any) => void) {
    socket.value?.on('task:updated', cb);
  }

  function onTaskDeleted(cb: (data: { id: number }) => void) {
    socket.value?.on('task:deleted', cb);
  }

  /** Подписывает экран доски на перемещения карточек внутри текущей доски. */
  function onTaskMoved(cb: (data: ITaskMovedEvent) => void) {
    socket.value?.on('task:moved', cb);
  }

  function onTaskRelocated(cb: (data: ITaskRelocatedEvent) => void) {
    socket.value?.on('task:relocated', cb);
  }

  /** Подписка на события колонок */
  function onColumnCreated(cb: (column: any) => void) {
    socket.value?.on('column:created', cb);
  }

  function onColumnUpdated(cb: (column: any) => void) {
    socket.value?.on('column:updated', cb);
  }

  function onColumnDeleted(cb: (data: { id: number }) => void) {
    socket.value?.on('column:deleted', cb);
  }

  function onColumnReordered(cb: (data: { ids: number[] }) => void) {
    socket.value?.on('column:reordered', cb);
  }

  /** Регистрирует сверку данных, выполняемую после восстановления соединения. */
  function onConnectionRestored(cb: () => void | Promise<void>) {
    // Set не допускает повторной регистрации одного обработчика.
    connectionRestoredHandlers.add(cb);

    // Возвращаем функцию отписки для явного управления жизненным циклом.
    return () => connectionRestoredHandlers.delete(cb);
  }

  /** Полностью закрывает realtime-канал и очищает его обработчики. */
  function disconnect() {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = null;
    leaveBoard();
    socket.value?.removeAllListeners();
    socket.value?.disconnect();
    socket.value = null;
    connectionState.value = 'disconnected';
    hasConnected = false;
    connectionRestoredHandlers.clear();
  }

  onUnmounted(() => {
    disconnect();
  });

  return {
    socket,
    connectionState,
    connect,
    disconnect,
    joinBoard,
    leaveBoard,
    onTaskCreated,
    onUserAvailabilityChanged,
    onTaskUpdated,
    onTaskDeleted,
    onTaskMoved,
    onTaskRelocated,
    onColumnCreated,
    onColumnUpdated,
    onColumnDeleted,
    onColumnReordered,
    onConnectionRestored
  };
}
