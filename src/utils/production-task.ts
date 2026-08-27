/**
 * Возвращает пользовательский номер ПЗ.
 * Под-ПЗ нумеруются внутри активной семьи по сохранённому порядку.
 */
export const getProductionTaskDisplayNumber = (
  productionTaskId: number,
  parentProductionTaskId: number | null | undefined,
  subtaskOrder: number | null | undefined
): string => {
  if (parentProductionTaskId == null) return String(productionTaskId);

  return `${parentProductionTaskId}.${Number(subtaskOrder ?? 0) + 1}`;
};
