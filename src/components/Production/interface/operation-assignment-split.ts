import type {
  ModelOperationPosition,
  ModelProductionOperationPos,
  ProductionTaskWithSubtasksZodType
} from '@pksep/zod-shared';

export interface IOperationAssignmentRow {
  operation: ModelOperationPosition & {
    assignments?: IOperationAssignment[];
  };
  position: Omit<ModelProductionOperationPos, 'operation_positions'> & {
    operation_positions?: IOperationAssignmentRow['operation'][];
  };
  label: string;
}

export interface IOperationAssignment {
  id: number;
  priority: number;
  quantity: number;
  count_created: number;
  user_id: number;
  equipment_id: number | null;
  is_relevance: boolean;
  ban?: boolean;
}

export interface IOperationAssignmentInput {
  sourceAssignmentId?: number;
  userId: number;
  equipmentId: number | null;
  quantity: number;
}

export interface ISplitOperationPositionPayload
  extends IOperationAssignmentInput {
  additionalAssignments?: IOperationAssignmentInput[];
}

export interface IChangeOperationAssignmentsPayload {
  assignments: IOperationAssignmentInput[];
  removeAssignmentIds: number[];
}

export type OperationAssignmentsPayload =
  | ISplitOperationPositionPayload
  | IChangeOperationAssignmentsPayload;

export interface IOperationAssignmentDraft extends IOperationAssignmentInput {
  key: number;
  /** Всё количество источника переносится сменой исполнителя без новой доли. */
  fullTransfer?: boolean;
}

export interface IOperationAssignmentsFormHandle {
  save: () => Promise<void>;
}

export interface IOperationAssignmentsProps {
  task: ProductionTaskWithSubtasksZodType;
  disabled?: boolean;
  operationPositionId?: number | null;
  productionOperationPosId?: number;
  openOnMount?: boolean;
  compact?: boolean;
  modalForm?: boolean;
}

export interface IOperationAssignmentsEmit {
  (e: 'updated'): void;
  (e: 'cancel'): void;
  (e: 'saving-change', saving: boolean): void;
  (e: 'submit-ready', ready: boolean): void;
  (e: 'draft-change', hasDrafts: boolean): void;
}

export interface IModalSplitOperationProps {
  allowTaskSplit?: boolean;
  task: ProductionTaskWithSubtasksZodType;
  productionOperationPosId: number;
  initialOperationPositionId?: number | null;
  disabled?: boolean;
}

export interface IModalSplitOperationEmit {
  (e: 'unmount-split-task'): void;
  (e: 'unmount-close'): void;
  (e: 'unmount-split-completed'): void;
}
