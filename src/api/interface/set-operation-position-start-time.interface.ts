export interface ISetOperationPositionStartTimePayload {
  operationPositionId: number;
  assignmentId?: number;
  time: Date | null;
}
