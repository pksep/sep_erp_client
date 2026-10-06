import { tablesEnumConfig } from '@pksep/zod-shared';

/** Колонки истории отметок на страницах производственных заданий. */
export const productionTaskCompletionColumns: readonly tablesEnumConfig[] = [
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];

/** Отличает историю отметок от итогов выполнения текущей операции. */
export const isProductionTaskCompletionColumn = (
  column: tablesEnumConfig
): boolean => {
  // Эти ключи не совпадают с количествами предыдущей, текущей и следующей операции.
  return productionTaskCompletionColumns.includes(column);
};
