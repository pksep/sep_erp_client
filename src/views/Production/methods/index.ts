import { ModelProductionTask } from '@sep-erp-server/zod-shared';

export const getEmployePosition = (
  operationId: number,
  userId: number,
  task: ModelProductionTask
): any => {
  for (const item of task.production_operation_pos) {
    const findOperation = item.operationPositions.find(
      el => el.id === operationId
    );
    if (!findOperation) continue;

    const findEmployePosition = findOperation.employeePositions.find(
      emPos => emPos.userId === userId
    );

    return findEmployePosition;
  }
};
