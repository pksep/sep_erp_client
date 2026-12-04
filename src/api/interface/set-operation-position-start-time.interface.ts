export interface ISetOperationPositionStartTimePayload {
  equipmentId?: number;
  operationPositionId: number;
  assignmentId?: number;
  time: Date | null;
  additionalMinutes?: number;
}
