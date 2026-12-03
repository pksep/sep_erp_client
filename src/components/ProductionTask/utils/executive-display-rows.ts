import { calculateEndDate, calculateStartDate } from '@pksep/zod-shared';
import type {
  IExecutiveAdditionalRow,
  IExecutiveDisplayRow,
  IExecutiveSortPosition
} from '../interface/executive-display-rows';
import type {
  ResourceQueueRef,
  ResourceQueueTableRow
} from '@/api/interface/resource-queue-snapshot';
import { getResourceQueueRefKey } from './resource-queue-order';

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
  hasMorePositions = false,
  queueOrder?: readonly ResourceQueueRef[] | null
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
  const queueIndexes = new Map(
    (queueOrder ?? []).map((item, index) => [
      getResourceQueueRefKey(item),
      index
    ])
  );
  const lastIndex = lastPosition
    ? queueIndexes.get(
        getResourceQueueRefKey({
          operationPositionId: lastPosition.operationPositionId,
          assignmentId: lastPosition.assignmentId ?? null
        })
      )
    : undefined;
  const externalRows: IExecutiveDisplayRow<T>[] = additionalRows
    // Будущие задачи не обгоняют ещё не загруженные ПЗ при постраничной загрузке.
    .filter(row => {
      if (!sortByStartTime || !hasMorePositions) return true;

      const index = queueIndexes.get(
        getResourceQueueRefKey({
          taskId: row.id,
          assignmentId: null
        })
      );
      // Равные даты и нулевые нормы не должны скрывать задачу перед загруженным ПЗ.
      if (lastIndex !== undefined && index !== undefined)
        return index < lastIndex;

      return getStartTimestamp(row.startTimeValue) < pageBoundary;
    })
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

/** Сравнивает даты соседей, пропуская только нерабочее время их календаря. */
export const findExecutiveQueueViolation = (
  rows: ResourceQueueTableRow[]
): ResourceQueueRef | null => {
  for (let index = 1; index < rows.length; index++) {
    const current = rows[index];
    const previous = rows[index - 1];
    const start = current.startTime
      ? new Date(current.startTime).getTime()
      : null;
    const finish = previous.calculatedCreateTime
      ? new Date(previous.calculatedCreateTime).getTime()
      : null;

    // Минута вперёд и обратно выбирает начало следующего рабочего интервала.
    const nextWorkStart =
      start !== null &&
      finish !== null &&
      start > finish &&
      Number.isFinite(finish)
        ? calculateStartDate(
            calculateEndDate(new Date(finish), 1, current.calendar),
            1,
            current.calendar
          ).getTime()
        : null;

    if (
      start === null ||
      finish === null ||
      (start !== finish && start !== nextWorkStart)
    )
      return {
        ...(current.taskId !== undefined
          ? { taskId: current.taskId }
          : { operationPositionId: current.operationPositionId }),
        assignmentId: current.assignmentId ?? null
      };
  }

  return null;
};
