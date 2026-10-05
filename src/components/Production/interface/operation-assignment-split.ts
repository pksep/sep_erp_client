import type {
  ModelOperationPosition,
  ModelProductionOperationPos
} from '@pksep/zod-shared';

export interface IOperationAssignmentRow {
  operation: ModelOperationPosition & {
    assignments?: IOperationAssignment[];
  };
  position: ModelProductionOperationPos;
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
}

export interface ISplitOperationPositionPayload {
  sourceAssignmentId?: number;
  userId: number;
  equipmentId: number | null;
  quantity: number;
}
