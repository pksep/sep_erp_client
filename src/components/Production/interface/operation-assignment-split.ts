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

export interface ISplitOperationPositionPayload {
  sourceAssignmentId?: number;
  userId: number;
  equipmentId: number | null;
  quantity: number;
}

export interface IOperationAssignmentsProps {
  task: ProductionTaskWithSubtasksZodType;
  disabled?: boolean;
  operationPositionId?: number | null;
  openOnMount?: boolean;
  compact?: boolean;
  modalForm?: boolean;
}

export interface IOperationAssignmentsEmit {
  (e: 'updated'): void;
  (e: 'cancel'): void;
  (e: 'saving-change', saving: boolean): void;
}

export interface IModalSplitOperationProps {
  task: ProductionTaskWithSubtasksZodType;
  productionOperationPosId: number;
  disabled?: boolean;
}

export interface IModalSplitOperationEmit {
  (e: 'unmount-close'): void;
  (e: 'updated'): void;
}
