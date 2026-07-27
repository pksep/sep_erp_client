/**
 * Проверяет, что значение сортировки активно.
 * @param value - Текущее направление сортировки.
 * @returns Флаг активной сортировки.
 */
export const isSortDescActive = (
  value: boolean | undefined | null
): value is boolean => {
  // У активной сортировки значение всегда boolean.
  return value === true || value === false;
};
