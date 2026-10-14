import serverApi from '@/utils/api/server-api';

/** Читает общий статус двух очередей, не запуская перерасчёт. */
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
