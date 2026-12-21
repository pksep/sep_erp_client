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
const getTimestamp = (value: Date | string | null | undefined): number => {
  const timestamp = value ? new Date(value).getTime() : NaN;

  return Number.isFinite(timestamp) ? timestamp : Infinity;
};

/** При общем начале мгновенные работы предшествуют работам, которые займут время. */
const compareRows = <T extends IExecutiveSortPosition>(
  first: IExecutiveDisplayRow<T>,
  second: IExecutiveDisplayRow<T>
): number => {
  const firstStart = getTimestamp(
    first.kind === 'production'
      ? first.position.startTimeValue
      : first.row.startTimeValue
  );
  const secondStart = getTimestamp(
    second.kind === 'production'
      ? second.position.startTimeValue
      : second.row.startTimeValue
  );

  if (firstStart !== secondStart) return firstStart < secondStart ? -1 : 1;
  if (!Number.isFinite(firstStart)) return 0;

  const firstFinish = getTimestamp(
    first.kind === 'production'
      ? first.position.requiredTime
      : first.row.endTimeValue
  );
  const secondFinish = getTimestamp(
    second.kind === 'production'
      ? second.position.requiredTime
      : second.row.endTimeValue
  );

  return (
    Number(secondFinish === secondStart) - Number(firstFinish === firstStart)
  );
};

/** Объединяет ПЗ и задачи для отображения в хронологическом порядке. */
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
  const pageBoundary = productionRows[productionRows.length - 1];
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
    .map(row => ({
      kind: 'additional' as const,
      key: `additional:${row.id}`,
      row
    }))
    // Будущие задачи не обгоняют ещё не загруженные ПЗ при постраничной загрузке.
    .filter(item => {
      if (!sortByStartTime || !hasMorePositions) return true;

      const index = queueIndexes.get(
        getResourceQueueRefKey({
          taskId: item.row.id,
          assignmentId: null
        })
      );
      // Равные даты и нулевые нормы не должны скрывать задачу перед загруженным ПЗ.
      if (lastIndex !== undefined && index !== undefined)
        return index < lastIndex;

      return !!pageBoundary && compareRows(item, pageBoundary) < 0;
    });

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
      (start !== finish &&
        start !== nextWorkStart &&
        !(start > finish && (current.external || previous.external)))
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
