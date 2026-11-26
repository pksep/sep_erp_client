import type { ModelOperation } from '@pksep/zod-shared';

/** Контекст ручного начала одной доли разделённой операции. */
export interface IOperationPathStartTimeAssignment {
  /** Эффективный тип расчёта конкретного исполнителя или оборудования. */
  workStartCalcType?: string | null;
  id: number;
  quantity: number;
  countCreated?: number;
  startTime: Date | string | null;
  calculatedStartTime?: Date | string | null;
  calculateNeedsTime?: Date | string | null;
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  isManualStartTime: boolean;
  isRelevant: boolean;
  userLogin: string | null;
  equipmentName: string | null;
  userId?: number | null;
  equipmentId?: number | null;
}

/** Поля существующей позиции ПЗ, добавленные обогащением производственного пути. */
export interface IOperationPathStartTimeOperation extends ModelOperation {
  userLogin?: string | null;
  equipmentName?: string | null;
  userId?: number | null;
  equipmentId?: number | null;
  operationPositionId?: number | null;
  isRelevance?: boolean;
  isManualStartTime?: boolean;
  startTimeAssignments?: IOperationPathStartTimeAssignment[];
}

/** Снимок адресата календаря, чтобы дата не попала в другую операцию или долю. */
export interface IOperationPathStartTimeTarget {
  workStartCalcType?: string | null;
  calculatedStartTime?: Date | string | null;
  assignmentId: number | null;
  startTime: Date | string | null;
  workStartReadinessDelay?: number | null;
  isManualStartTime: boolean;
  isRelevant: boolean;
  label: string;
}

export interface IOperationPathStartTimeControlProps {
  assignmentId?: number | null;
  operation: Pick<
    IOperationPathStartTimeOperation,
    | 'operationPositionId'
    | 'calculatedStartTime'
    | 'isRelevance'
    | 'isManualStartTime'
    | 'startTimeAssignments'
    | 'startTime'
    | 'workStartReadinessDelay'
  > & { workStartCalcType?: string | null };
}

export interface IOperationPathStartTimeControlEmit {
  (event: 'unmount-refresh'): void;
}
