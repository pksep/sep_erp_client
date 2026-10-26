import { onUnmounted, ref, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { io, Socket } from 'socket.io-client';
import { telemetryError } from '@/telemetry/otel-logs';
import { IS_CALENDAR_SERVICE_ENABLED } from '@/utils/development-services';
import type {
  ICalendarCommentCreatedSocketPayload,
  ICalendarEvent
} from '@/api/calendar';

const CALENDAR_WS_URL =
  import.meta.env.VITE_CALENDAR_SERVICE_URL || 'http://localhost:3002/calendar';
const CALENDAR_SOCKET_PATH =
  import.meta.env.VITE_CALENDAR_SOCKET_PATH?.trim() || '/socket.io';

export function useCalendarSocket() {
  const socket = ref<Socket | null>(null);
  const authStore = useAuthStore();

  // A rotated cookie must replace the access token captured by the old channel.
  watch(
    () => authStore.getAuth?.token,
    token => {
      if (!token) {
        disconnect();
        return;
      }

      if (socket.value) {
        socket.value.disconnect();
        socket.value.connect();
      }
    }
  );

  /** Подключает realtime только для включённого сервиса календаря. */
  function connect(): void {
    // Не создаём сокет и его автоматические попытки восстановления в dev-offline.
    if (!IS_CALENDAR_SERVICE_ENABLED) return;

    if (socket.value?.connected) return;

    socket.value = io(CALENDAR_WS_URL, {
      path: CALENDAR_SOCKET_PATH,
      transports: ['websocket'],
      withCredentials: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });

    socket.value.on('connect_error', err => {
      // Диагностируем сбой без адреса и данных авторизации сокета.
      telemetryError('websocket.connect_error', err, {
        'socket.service': 'calendar'
      });

      console.warn('[Calendar WS] Connection error:', err.message);
    });
  }

  function onEventCreated(cb: (event: ICalendarEvent) => void) {
    socket.value?.on('calendar:event-created', cb);
  }

  function onEventUpdated(cb: (event: ICalendarEvent) => void) {
    socket.value?.on('calendar:event-updated', cb);
  }

  function onEventDeleted(cb: (data: { id: string }) => void) {
    socket.value?.on('calendar:event-deleted', cb);
  }

  /** Подписывает форму события на новые комментарии календаря. */
  function onCommentCreated(
    cb: (data: ICalendarCommentCreatedSocketPayload) => void
  ) {
    socket.value?.on('calendar:comment-created', cb);
  }

  function disconnect() {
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
    onEventCreated,
    onEventUpdated,
    onEventDeleted,
    onCommentCreated
  };
}
