import { DateAlertMessage } from '@/utils/enums';
import getDateTooltip from './get-date-tooltip';
import {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from './get-start-time-class';
import type {
  IOperationDateAlert,
  IOperationDateNeighbours,
  IOperationDateSequenceItem,
  OperationDateValue
} from './interface/operation-date-alert';

/** Находит ближайшие операции по технологическому порядку внутри одного ПЗ. */
export const getOperationDateNeighbours = <
  T extends IOperationDateSequenceItem
>(
  operation: IOperationDateSequenceItem,
  operations: readonly T[]
): IOperationDateNeighbours<T> => {
  const result: IOperationDateNeighbours<T> = {};

  // Пустые столбцы и архивные операции не являются соседями действующей операции.
  if (operation.idx == null || operation.ban) return result;

  for (const candidate of operations) {
    if (
      candidate.ban ||
      candidate.idx == null ||
      candidate.productionTaskId !== operation.productionTaskId
    ) {
      continue;
    }

    // Пропуски индексов допустимы; порядок массива на экране не влияет на связь.
    if (
      candidate.idx < operation.idx &&
      (!result.previous || candidate.idx > result.previous.idx)
    ) {
      result.previous = candidate;
    }

    if (
      candidate.idx > operation.idx &&
      (!result.next || candidate.idx < result.next.idx)
    ) {
      result.next = candidate;
    }
  }

  return result;
};

/** Формирует предупреждение начала работ из двух независимых условий. */
export const getOperationStartAlert = (
  startTime: OperationDateValue,
  previousOperationEndTime?: OperationDateValue,
  hasSequenceOverlap = false,
  workStartReadinessDelay?: number | null
): IOperationDateAlert => {
  // Не разбираем отображаемую дату: все потребители передают исходное значение API.
  const isLate = getCheckLateStartTime(startTime);
  const isOverlay = getCheckOverlayStartTime(
    startTime,
    previousOperationEndTime
  );
  const tooltip = getDateTooltip([
    [isLate, DateAlertMessage.earlyStartTime],
    [
      typeof workStartReadinessDelay === 'number' &&
        workStartReadinessDelay < 0,
      DateAlertMessage.workStartReadinessDelay
    ],
    [isOverlay, DateAlertMessage.overlappingPreviousOperation],
    [hasSequenceOverlap, DateAlertMessage.earlyStartTimeOperation]
  ]);

  return { className: tooltip ? 'color_red' : '', tooltip };
};

/** Проверяет пересечения всей цепочки, не сравнивая первую операцию с самой собой. */
export const getOperationSequenceStartAlert = (
  startTime: OperationDateValue,
  operations: readonly IOperationDateSequenceItem[],
  workStartReadinessDelay?: number | null
): IOperationDateAlert => {
  const hasOverlap = operations.some(operation => {
    // Даты соседнего ПЗ и архивных операций не участвуют в текущей цепочке.
    const { previous } = getOperationDateNeighbours(operation, operations);

    return (
      !operation.ban &&
      getCheckOverlayStartTime(
        operation.startTime,
        previous?.calculateNeedsTime
      )
    );
  });

  return getOperationStartAlert(
    startTime,
    null,
    hasOverlap,
    workStartReadinessDelay
  );
};

/** Объясняет нарушения даты окончания, используя реальные даты соседних операций. */
export const getOperationEndAlert = (
  endTime: OperationDateValue,
  isCorrectDate?: boolean,
  startTime?: OperationDateValue,
  previousOperationEndTime?: OperationDateValue,
  nextOperationStartTime?: OperationDateValue
): IOperationDateAlert => {
  // Отсутствующая или невалидная дата не создаёт предупреждение готовности.
  const hasEndTime =
    Boolean(endTime) && Number.isFinite(new Date(endTime).getTime());
  const tooltip = getDateTooltip([
    [hasEndTime && isCorrectDate === false, DateAlertMessage.latePrepare],
    [
      getCheckOverlayStartTime(startTime, previousOperationEndTime),
      DateAlertMessage.overlappingPreviousOperation
    ],
    [
      getCheckOverlayStartTime(nextOperationStartTime, endTime),
      DateAlertMessage.lateNextOperation
    ]
  ]);

  return { className: tooltip ? 'color_red' : '', tooltip };
};
