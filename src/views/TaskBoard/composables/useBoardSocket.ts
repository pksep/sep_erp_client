import { ref, onUnmounted } from 'vue';
import { io, Socket } from 'socket.io-client';
import type { ITaskRelocatedEvent } from '@/views/TaskBoard/interface/task-location';

const BOARD_WS_URL = '/board';
const BOARD_SOCKET_PATH =
  import.meta.env.VITE_BOARD_SOCKET_PATH?.trim() || '/board-api/socket.io';

/**
 * Composable для подключения к WebSocket канбан-доски.
 * Автоматически подписывается на комнату board:{boardId}
 * и вызывает callback'и при событиях.
 */
export function useBoardSocket() {
  const socket = ref<Socket | null>(null);
  let currentBoardId: number | null = null;

  function connect() {
    if (socket.value?.connected) return;

    socket.value = io(BOARD_WS_URL, {
      path: BOARD_SOCKET_PATH,
      withCredentials: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });

    socket.value.on('connect', () => {
      console.log('[WS] Connected:', socket.value?.id);
      // При реконнекте — заново подписываемся на комнату
      if (currentBoardId) {
        socket.value?.emit('board:join', { boardId: currentBoardId });
      }
    });

    socket.value.on('disconnect', reason => {
      console.log('[WS] Disconnected:', reason);
    });

    socket.value.on('connect_error', err => {
      console.warn('[WS] Connection error:', err.message);
    });
  }

  function joinBoard(boardId: number) {
    if (currentBoardId && currentBoardId !== boardId) {
      leaveBoard();
    }
    currentBoardId = boardId;
    socket.value?.emit('board:join', { boardId });
  }

  function leaveBoard() {
    if (currentBoardId) {
      socket.value?.emit('board:leave', { boardId: currentBoardId });
      currentBoardId = null;
    }
  }

  /** Подписка на события задач */
  function onTaskCreated(cb: (task: any) => void) {
    socket.value?.on('task:created', cb);
  }

  function onTaskUpdated(cb: (task: any) => void) {
    socket.value?.on('task:updated', cb);
  }

  function onTaskDeleted(cb: (data: { id: number }) => void) {
    socket.value?.on('task:deleted', cb);
  }

  function onTaskMoved(
    cb: (data: {
      taskId: number;
      fromColumnId: number;
      toColumnId: number;
      order: number;
    }) => void
  ) {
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

  function disconnect() {
    leaveBoard();
    socket.value?.removeAllListeners();
    socket.value?.disconnect();
    socket.value = null;
  }

  onUnmounted(() => {
    disconnect();
  });

  return {
    socket,
    connect,
    disconnect,
    joinBoard,
    leaveBoard,
    onTaskCreated,
    onTaskUpdated,
    onTaskDeleted,
    onTaskMoved,
    onTaskRelocated,
    onColumnCreated,
    onColumnUpdated,
    onColumnDeleted,
    onColumnReordered
  };
}
