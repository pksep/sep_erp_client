import { onUnmounted, watch } from 'vue';
import { io, type Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { useTaskActivityStore } from '@/stores/task-activity';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';
import type { ITaskActivityChange } from '../interface/task-activity';

/** Один личный канал меню; его жизненный цикл строго ограничен текущим аккаунтом. */
export function useTaskActivityConnection(): void {
  // Не создаём личный канал меню, фоновые таймеры и обработчики focus в dev-offline.
  if (!IS_BOARD_SERVICE_ENABLED) return;

  const auth = useAuthStore();
  const permissions = usePermissionsStore();
  const activity = useTaskActivityStore();
  let socket: Socket | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let retry: ReturnType<typeof setTimeout> | null = null;
  let generation = 0;
  let includeFeed = false;

  /** Сводит серию сообщений о правках к одному обновлению. */
  function scheduleRefresh(withFeed = true): void {
    // Настоящее изменение задачи имеет приоритет над соседней отметкой прочтения.
    includeFeed ||= withFeed;
    // Постоянный поток правок не откладывает обновление до бесконечности.
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      const refreshFeed = includeFeed;
      const currentGeneration = generation;
      includeFeed = false;
      void Promise.all([
        activity.refresh(refreshFeed),
        activity.refreshNotifications()
      ]).then(() => {
        // Пропущенная серия действий догружается такими же небольшими порциями.
        if (
          currentGeneration === generation &&
          ((activity.feedActive && activity.hasMoreNew) ||
            activity.hasMoreNotifications)
        )
          scheduleRefresh();
      });
    }, 250);
  }

  /** Закрывает канал без накопления сообщений и повторных подключений старого пользователя. */
  function stop(): void {
    generation += 1;
    if (timer) clearTimeout(timer);
    if (retry) clearTimeout(retry);
    timer = null;
    retry = null;
    includeFeed = false;
    socket?.removeAllListeners();
    socket?.disconnect();
    socket = null;
  }

  /** REST выдаёт штатную board-cookie до подключения личного realtime. */
  async function start(): Promise<void> {
    stop();
    const currentGeneration = generation;
    await Promise.all([activity.refresh(), activity.refreshNotifications()]);
    if (currentGeneration !== generation) return;
    socket = io('/board', {
      path:
        import.meta.env.VITE_BOARD_SOCKET_PATH?.trim() ||
        '/board-api/socket.io',
      withCredentials: true,
      transports: ['websocket', 'polling'],
      tryAllTransports: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000
    });
    socket.on('activity:ready', () => scheduleRefresh());
    socket.on('activity:changed', (change?: ITaskActivityChange) => {
      activity.invalidateNotification(
        change?.eventId,
        change?.readOnly === true
      );
      if (change?.readOnly !== true) activity.invalidateEvent(change?.eventId);
      scheduleRefresh(change?.readOnly !== true);
    });
    socket.on('activity:general-changed', (change?: ITaskActivityChange) => {
      if (activity.scope === 'all') {
        activity.invalidateEvent(change?.eventId);
        if (activity.feedActive) scheduleRefresh();
      }
    });
    socket.on('board:resync', () => scheduleRefresh());
    socket.on('disconnect', reason => {
      if (reason !== 'io server disconnect') return;
      if (retry) clearTimeout(retry);
      retry = setTimeout(() => {
        retry = null;
        socket?.connect();
      }, 2000);
    });
    socket.on('connect_error', () => {
      if (socket?.active || retry) return;
      retry = setTimeout(() => {
        retry = null;
        socket?.connect();
      }, 2000);
    });
  }

  const stopWatch = watch(
    [
      () => auth._sessionRevision,
      () => !!auth.getAuth,
      () => permissions.can('general.projects', 'view')
    ],
    ([, authenticated, allowed]) => {
      stop();
      activity.resetSessionState();
      if (authenticated && allowed) void start();
    },
    { immediate: true, flush: 'sync' }
  );

  /** Подстраховывает пропущенные сообщения и заново проверяет права после возврата к странице. */
  function refreshVisible(): void {
    if (
      auth.getAuth &&
      permissions.can('general.projects', 'view') &&
      !document.hidden
    )
      scheduleRefresh();
  }

  window.addEventListener('focus', refreshVisible);
  document.addEventListener('visibilitychange', refreshVisible);
  const interval = setInterval(refreshVisible, 60000);

  onUnmounted(() => {
    stopWatch();
    stop();
    clearInterval(interval);
    window.removeEventListener('focus', refreshVisible);
    document.removeEventListener('visibilitychange', refreshVisible);
  });
}
