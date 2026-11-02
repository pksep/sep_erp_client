/** Исходная дата API; локализованные строки используются только для вывода. */
export type OperationDateValue = Date | string | null | undefined;

/** Уже рассчитанные сервером даты операции выбранного ПЗ. */
export interface IOperationDateSequenceItem {
  workStartReadinessDelay?: number | null;
  idx?: number;
  productionTaskId?: number;
  ban?: boolean;
  startTime?: OperationDateValue;
  calculateNeedsTime?: OperationDateValue;
}

/** Цвет и текст всегда описывают один и тот же набор нарушений. */
export interface IOperationDateAlert {
  className: string;
  tooltip: string;
}

export interface IOperationDateNeighbours<T> {
  previous?: T;
  next?: T;
}
