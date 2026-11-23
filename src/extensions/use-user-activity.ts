import { onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { startUserActivityTracking } from '@/telemetry/user-activity';
import PATH_TO_SERVER from '@/utils/path';

/** Подключает активность к жизненному циклу подтверждённого аккаунта ERP. */
export function useUserActivity(): void {
  if (import.meta.env.VITE_OTEL_LOGS_ENABLED === 'false') return;

  const authStore = useAuthStore();
  let stopTracking: (() => void) | undefined;

  /** Сбрасывает незавершённую активность при выходе и повторном входе. */
  const stop = (): void => {
    stopTracking?.();
    stopTracking = undefined;
  };

  watch(
    [() => authStore.getAuth?.id, () => authStore._sessionRevision],
    (): void => {
      stop();

      // Ротация access token не создаёт новый трекер и не сбрасывает throttle.
      if (authStore.getAuth?.id) {
        stopTracking = startUserActivityTracking(
          `${PATH_TO_SERVER}api/activity/heartbeat`
        );
      }
    },
    { immediate: true, flush: 'sync' }
  );

  onUnmounted(stop);
}
