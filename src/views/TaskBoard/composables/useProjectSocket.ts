import { ref, onUnmounted } from 'vue';
import { io, Socket } from 'socket.io-client';

const PROJECT_WS_URL =
  import.meta.env.VITE_BOARD_SOCKET_URL || 'http://localhost:3000/board';

/**
 * Composable для подписки на события проекта через WebSocket.
 * Используется на ProjectsPage для отслеживания обновлений списка проектов.
 */
export function useProjectSocket() {
  const socket = ref<Socket | null>(null);
  let currentProjectId: number | null = null;

  function connect() {
    if (socket.value?.connected) return;

    socket.value = io(PROJECT_WS_URL, {
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });

    socket.value.on('connect', () => {
      console.log('[WS:Project] Connected:', socket.value?.id);
      if (currentProjectId) {
        socket.value?.emit('project:join', { projectId: currentProjectId });
      }
    });

    socket.value.on('disconnect', reason => {
      console.log('[WS:Project] Disconnected:', reason);
    });
  }

  function joinProject(projectId: number) {
    if (currentProjectId && currentProjectId !== projectId) {
      leaveProject();
    }
    currentProjectId = projectId;
    socket.value?.emit('project:join', { projectId });
  }

  function leaveProject() {
    if (currentProjectId) {
      socket.value?.emit('project:leave', { projectId: currentProjectId });
      currentProjectId = null;
    }
  }

  function onProjectUpdated(cb: (project: any) => void) {
    socket.value?.on('project:updated', cb);
  }

  function onProjectDeleted(cb: (data: { id: number }) => void) {
    socket.value?.on('project:deleted', cb);
  }

  function disconnect() {
    leaveProject();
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
    joinProject,
    leaveProject,
    onProjectUpdated,
    onProjectDeleted
  };
}
