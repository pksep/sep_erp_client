import { onScopeDispose, ref, watch, type Ref } from 'vue';
import { fetchProductionRecalculationStatus } from '@/api/production-recalculation';
import { useNotificationsStore } from '@/stores/notifications';

const NOTIFICATION_ID = 'production-recalculation';
const POLL_INTERVAL = 3000;
const RETRY_INTERVAL = 10000;
const REQUEST_TIMEOUT = 15000;

/** Открытые таблицы перечитывают загрузку по одному общему опросу производства. */
export const completedProductionRecalculation = ref(0);

/** Показывает ход перерасчётов и необходимость обновить открытые данные после них. */
export const useProductionRecalculationNotification = (
  enabled: Ref<boolean>
): void => {
  const notificationsStore = useNotificationsStore();
  let generation = 0;
  let recalculationObserved = false;
  let revision: string | undefined;
  let wasPending: boolean | undefined;
  let observationStartedAt = performance.now();
  let observationStartedWallTime = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;

  /** Отменяет опрос и исключает применение ответа после выхода из раздела. */
  const stop = (): void => {
    generation++;
    clearTimeout(timer);
    timer = undefined;
    controller?.abort();
    controller = undefined;
    // После выхода из раздела его страницы будут заново загружать данные.
    recalculationObserved = false;
    revision = undefined;
    wasPending = undefined;
    observationStartedAt = performance.now();
    observationStartedWallTime = Date.now();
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
      const status = await fetchProductionRecalculationStatus(
        requestController.signal
      );

      // Старый ответ не может восстановить сообщение после навигации или logout.
      if (session !== generation || !enabled.value) return;

      // Первый успешный ответ может прийти после быстрого задания или периода offline.
      // Сравниваем длительность с Redis TIME, а не часы браузера и API-сервера.
      // На Windows монотонные часы могут останавливаться во время сна устройства.
      const observationElapsed = Math.max(
        performance.now() - observationStartedAt,
        Date.now() - observationStartedWallTime,
        0
      );
      const changed =
        revision === undefined
          ? status.lastActivityAt > 0 &&
            status.lastActivityAt >= status.checkedAt - observationElapsed - 1
          : status.revision !== revision;

      // Повторный ответ не восстанавливает закрытую пользователем плашку.
      // Новая ревизия или переход между выполнением и завершением покажет её снова.
      const statusChanged = changed || status.pending !== wasPending;

      if (status.pending || changed) recalculationObserved = true;
      revision = status.revision;
      wasPending = status.pending;

      if (recalculationObserved && statusChanged) {
        if (!status.pending) completedProductionRecalculation.value++;

        notificationsStore.addUserActionNotified({
          id: NOTIFICATION_ID,
          title: status.pending
            ? ''
            : 'Данные могли измениться после выполнения расчётов.',
          message: status.pending
            ? 'Подождите, выполняется перерасчёт производственных заданий…'
            : 'Обновите страницу, чтобы увидеть актуальную информацию',
          type: 'i',
          icon: 'info',
          persistent: true,
          // Активный перерасчёт использует ту же плашку с загрузкой, что и статус доски.
          loading: status.pending,
          reload: !status.pending
        });
      } else if (!recalculationObserved) {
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
