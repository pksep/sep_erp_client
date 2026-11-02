import { onScopeDispose, watch, type Ref } from 'vue';
import { fetchProductionRecalculationPending } from '@/api/production-recalculation';
import { useNotificationsStore } from '@/stores/notifications';

const NOTIFICATION_ID = 'production-recalculation';
const POLL_INTERVAL = 3000;
const RETRY_INTERVAL = 10000;
const REQUEST_TIMEOUT = 15000;

/** Показывает единый статус перерасчётов, пока открыт раздел производства или склада. */
export const useProductionRecalculationNotification = (
  enabled: Ref<boolean>
): void => {
  const notificationsStore = useNotificationsStore();
  let generation = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;

  /** Отменяет опрос и исключает применение ответа после выхода из раздела. */
  const stop = (): void => {
    generation++;
    clearTimeout(timer);
    timer = undefined;
    controller?.abort();
    controller = undefined;
    notificationsStore.removeUserActionNotified(NOTIFICATION_ID);
  };

  /** Последовательно читает статус; отсутствие связи не означает завершение работ. */
  const poll = async (session: number): Promise<void> => {
    if (session !== generation || !enabled.value) return;

    const requestController = new AbortController();
    controller = requestController;
    const requestTimeout = setTimeout(
      () => requestController.abort(),
      REQUEST_TIMEOUT
    );
    let nextPollInterval = POLL_INTERVAL;

    try {
      const pending = await fetchProductionRecalculationPending(
        requestController.signal
      );

      // Старый ответ не может восстановить сообщение после навигации или logout.
      if (session !== generation || !enabled.value) return;

      if (pending) {
        notificationsStore.addUserActionNotified({
          id: NOTIFICATION_ID,
          title: 'Уведомление',
          message: 'Выполняется перерасчёт производственных заданий',
          type: 'i',
          persistent: true
        });
      } else {
        notificationsStore.removeUserActionNotified(NOTIFICATION_ID);
      }
    } catch {
      // Сохраняем последний подтверждённый статус и реже повторяем запрос при ошибке.
      nextPollInterval = RETRY_INTERVAL;
    } finally {
      clearTimeout(requestTimeout);

      if (controller === requestController) controller = undefined;

      // Новый запрос начинается только после завершения предыдущего.
      if (session === generation && enabled.value) {
        timer = setTimeout(() => void poll(session), nextPollInterval);
      }
    }
  };

  // При переходах между подразделами enabled остаётся true: сообщение не мигает.
  watch(
    enabled,
    isEnabled => {
      stop();

      if (isEnabled) void poll(generation);
    },
    { immediate: true }
  );

  onScopeDispose(stop);
};
