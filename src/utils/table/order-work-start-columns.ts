import { tablesEnumConfig } from '@pksep/zod-shared';

/** Порядок связанных столбцов начала работ, включая необязательную просрочку начала. */
const workStartColumnOrder: readonly tablesEnumConfig[] = [
  tablesEnumConfig.startTime,
  tablesEnumConfig.workStartReadinessDelay,
  tablesEnumConfig.startTimeDelay,
  tablesEnumConfig.calculatedStartTimeDelay
];

/**
 * Исправляет порядок блока начала работ в том числе для старых настроек таблиц.
 * @param columns - Уже объединённые сохранённые и недостающие столбцы.
 * @param getField - Ключ столбца либо ключ из описания настроек.
 * @returns Новый массив без изменения видимости, состава и порядка остальных полей.
 */
export const orderWorkStartColumns = <T>(
  columns: readonly T[],
  getField: (column: T) => tablesEnumConfig | undefined
): T[] => {
  // Определяем принадлежность к блоку один раз; отсутствующие поля не добавляем.
  const entries = columns.map(column => ({
    column,
    rank: workStartColumnOrder.findIndex(field => field === getField(column))
  }));
  const firstIndex = entries.findIndex(entry => entry.rank >= 0);

  if (firstIndex < 0) return [...columns];

  // Блок занимает место первого из своих столбцов; остальные сохраняют свой порядок.
  const workStartColumns = entries
    .filter(entry => entry.rank >= 0)
    .sort((left, right) => left.rank - right.rank)
    .map(entry => entry.column);
  const orderedColumns = entries
    .filter(entry => entry.rank < 0)
    .map(entry => entry.column);

  orderedColumns.splice(firstIndex, 0, ...workStartColumns);

  return orderedColumns;
};
