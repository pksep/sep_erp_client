import type {
  IExecutiveAdditionalRow,
  IExecutiveDisplayRow,
  IExecutiveSortPosition
} from '../interface/executive-display-rows';

/** Отправляет отсутствующие и некорректные даты в конец списка. */
const getStartTimestamp = (value: Date | string | null | undefined): number => {
  const timestamp = value ? new Date(value).getTime() : NaN;

  return Number.isFinite(timestamp) ? timestamp : Infinity;
};

/** Объединяет строки для показа, сохраняя модели ПЗ и их исходный порядок при равных датах. */
export const getExecutiveDisplayRows = <T extends IExecutiveSortPosition>(
  positions: T[],
  additionalRows: IExecutiveAdditionalRow[],
  sortByStartTime = false,
  hasMorePositions = false
): IExecutiveDisplayRow<T>[] => {
  const productionRows: IExecutiveDisplayRow<T>[] = positions.map(position => ({
    kind: 'production',
    key: `production:${position.operationPositionId}:${position.assignmentId ?? 'primary'}`,
    position
  }));
  const lastPosition = positions[positions.length - 1];
  const pageBoundary = lastPosition
    ? getStartTimestamp(lastPosition.startTimeValue)
    : -Infinity;
  const externalRows: IExecutiveDisplayRow<T>[] = additionalRows
    // Будущие задачи не обгоняют ещё не загруженные ПЗ при постраничной загрузке.
    .filter(
      row =>
        !sortByStartTime ||
        !hasMorePositions ||
        getStartTimestamp(row.startTimeValue) < pageBoundary
    )
    .map(row => ({ kind: 'additional', key: `additional:${row.id}`, row }));

  /** Сравнивает исходные даты с учётом времени, включая одинаковые и пустые значения. */
  const compareRows = (
    first: IExecutiveDisplayRow<T>,
    second: IExecutiveDisplayRow<T>
  ): number => {
    const firstDate = getStartTimestamp(
      first.kind === 'production'
        ? first.position.startTimeValue
        : first.row.startTimeValue
    );
    const secondDate = getStartTimestamp(
      second.kind === 'production'
        ? second.position.startTimeValue
        : second.row.startTimeValue
    );

    if (firstDate === secondDate) return 0;

    return firstDate < secondDate ? -1 : 1;
  };

  // Явная сортировка колонок ПЗ сохраняет приоритет; задачи упорядочены по своему началу.
  if (!sortByStartTime)
    return [...productionRows, ...externalRows.sort(compareRows)];

  return [...productionRows, ...externalRows].sort(compareRows);
};
