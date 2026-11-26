import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';

/** Возвращает самостоятельный ключ задачи или конкретной доли операции. */
export const getResourceQueueRefKey = (ref: ResourceQueueRef): string => {
  // Задача доски не совпадает с производственной операцией с таким же числом ID.
  return ref.taskId !== undefined
    ? `task:${ref.taskId}`
    : `operation:${ref.operationPositionId}:${ref.assignmentId ?? 'primary'}`;
};

/** Сравнивает работу с учётом отдельной идентичности задачи и доли операции. */
export const isSameResourceQueueRef = (
  first: ResourceQueueRef,
  second: ResourceQueueRef
): boolean => getResourceQueueRefKey(first) === getResourceQueueRefKey(second);

/** Показывает выбранный порядок независимо от ещё не пересчитанных дат строк. */
export const applyResourceQueueOrder = <T>(
  rows: T[],
  order: readonly ResourceQueueRef[] | null | undefined,
  getRef: (row: T) => ResourceQueueRef
): T[] => {
  if (!order?.length) return rows;

  const indices = new Map(
    order.map((ref, index) => [getResourceQueueRefKey(ref), index])
  );
  const ordered = rows.filter(row =>
    indices.has(getResourceQueueRefKey(getRef(row)))
  );
  ordered.sort(
    (first, second): number =>
      indices.get(getResourceQueueRefKey(getRef(first)))! -
      indices.get(getResourceQueueRefKey(getRef(second)))!
  );
  let cursor = 0;

  // Новые страницы и строки вне текущего фильтра сохраняют свои места и значения.
  // Повторное обновление данных не применяет одни и те же переносы второй раз.
  return rows.map(row =>
    indices.has(getResourceQueueRefKey(getRef(row))) ? ordered[cursor++] : row
  );
};
