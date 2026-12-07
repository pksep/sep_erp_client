import type { IExecutiveContentItem } from './index';

/** Исходная дата и идентичность строки; форматированный текст для сравнения не используется. */
export interface IExecutiveSortPosition {
  operationPositionId: number;
  assignmentId?: number | null;
  startTimeValue?: Date | string | null;
  /** Расчётное окончание операции, используемое в строке таблицы. */
  requiredTime?: Date | string | null;
}

/** Внешняя строка остаётся отдельной сущностью без производственных полей. */
export interface IExecutiveAdditionalRow {
  isAutomaticStartTime?: boolean;
  isManualStartTime?: boolean;
  endTimeValue?: Date | string | null;
  canEditStartDate?: boolean;
  canReadTask?: boolean;
  id: number;
  startTimeValue?: Date | string | null;
}

export type IExecutiveDisplayRow<
  T extends IExecutiveSortPosition = IExecutiveContentItem
> =
  | { kind: 'production'; key: string; position: T }
  | { kind: 'additional'; key: string; row: IExecutiveAdditionalRow };

export interface IExecutiveDisplayMoveEvent {
  draggedContext: { element: IExecutiveDisplayRow };
  relatedContext: { element?: IExecutiveDisplayRow };
}
