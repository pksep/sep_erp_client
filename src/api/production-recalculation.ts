import serverApi from '@/utils/api/server-api';
import type { IProductionRecalculationStatus } from './interface/production-recalculation';

/** Читает сохранённую активность очередей, не зависящую от длительности задания. */
export const fetchProductionRecalculationStatus = async (
  signal: AbortSignal
): Promise<IProductionRecalculationStatus> => {
  const response: unknown = await serverApi.get(
    '/production-recalculation/status',
    { parsed: true, request: { signal, cache: 'no-store' } }
  );

  // Повреждённый ответ не должен сбрасывать уже обнаруженную неактуальность.
  if (
    !response ||
    typeof response !== 'object' ||
    !('pending' in response) ||
    typeof response.pending !== 'boolean' ||
    !('revision' in response) ||
    typeof response.revision !== 'string' ||
    !response.revision ||
    !('lastActivityAt' in response) ||
    typeof response.lastActivityAt !== 'number' ||
    !Number.isSafeInteger(response.lastActivityAt) ||
    response.lastActivityAt < 0 ||
    !('checkedAt' in response) ||
    typeof response.checkedAt !== 'number' ||
    !Number.isSafeInteger(response.checkedAt) ||
    response.checkedAt < 0
  ) {
    throw new Error('Некорректный статус перерасчёта производственных заданий');
  }

  return {
    pending: response.pending,
    revision: response.revision,
    lastActivityAt: response.lastActivityAt,
    checkedAt: response.checkedAt
  };
};

/** Читает общий статус очередей производства, не запуская перерасчёт. */
export const fetchProductionRecalculationPending = async (
  signal: AbortSignal
): Promise<boolean> => {
  // Используем общий API-клиент с авторизацией и отменой при выходе из раздела.
  const response = await serverApi.get('/production-recalculation/pending', {
    parsed: true,
    request: { signal }
  });

  // Некорректный ответ не должен ошибочно скрывать ещё активный перерасчёт.
  if (typeof response !== 'boolean') {
    throw new Error('Некорректный статус перерасчёта производственных заданий');
  }

  return response;
};

/** Ожидает следующий опрос, освобождая таймер при закрытии окна. */
const delayRecalculationPoll = (signal: AbortSignal): Promise<void> => {
  return new Promise((resolve, reject) => {
    /** Отменяет паузу вместе с ожиданием пересчёта. */
    const abort = (): void => {
      clearTimeout(timer);
      reject(signal.reason);
    };

    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, 1000);

    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) {
      signal.removeEventListener('abort', abort);
      abort();
    }
  });
};

/** Ждёт серверный пересчёт после мутации, а не только постановку в очередь. */
export const waitForProductionRecalculation = async (
  signal: AbortSignal
): Promise<void> => {
  const controller = new AbortController();

  /** Передаёт отмену модалки текущему запросу или паузе. */
  const abort = (): void => controller.abort(signal.reason);

  const timeout = setTimeout(() => {
    controller.abort(new Error('Не удалось дождаться пересчёта за 2 минуты'));
  }, 120000);

  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) abort();

  try {
    // Ошибку статуса нельзя принимать за завершение фонового задания.
    controller.signal.throwIfAborted();
    while (await fetchProductionRecalculationPending(controller.signal)) {
      await delayRecalculationPoll(controller.signal);
      controller.signal.throwIfAborted();
    }
    controller.signal.throwIfAborted();
  } catch (error) {
    // Сохраняем причину тайм-аута даже при обёртке ошибки общим API-клиентом.
    controller.signal.throwIfAborted();
    throw error;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
};
