import type {
  ITaskByUser,
  ITaskByUserOperation
} from '@/views/Production/ProductionTask/interfaces/task-by-users-table';
import type { IOperationAssignmentRow } from '@/components/Production/interface/operation-assignment-split';
import {
  worksHors,
  type ModelUser,
  type ProductionTaskWithSubtasksZodType
} from '@pksep/zod-shared';

/**
 * Формирует сотрудников и их операции из одного набора сохранённых назначений.
 * Каждая сущность учитывается у сотрудника один раз, время — отдельно по каждой доле.
 */
export function getProductionTaskUserPositions(
  task: ProductionTaskWithSubtasksZodType,
  users: Pick<ModelUser, 'id' | 'login' | 'tabel'>[]
): ITaskByUser[] {
  const profiles = new Map(users.map(user => [user.id, user]));
  const rows = new Map<number, ITaskByUser>();
  const operationsByUser = new Map<number, Map<number, ITaskByUserOperation>>();
  const workingPositions = new Map(
    task.workingPosition.map(item => [item.id, item])
  );

  for (const position of task.production_operation_pos) {
    if (position.ban) continue;

    const item = workingPositions.get(position.metall_id || position.ass_id);
    if (!item) continue;

    const entity = item.product || item.detal || item.cbed;
    const operations = new Map(
      (entity?.techProcesses?.operations || []).map(operation => [
        operation.id,
        operation
      ])
    );
    const countedUsers = new Set<number>();
    const countedUserOperations = new Set<string>();
    // Установленная общая модель ещё не описывает назначения; используем тип формы разделения.
    const operationPositions: IOperationAssignmentRow['operation'][] =
      position.operation_positions || [];

    for (const operationPosition of operationPositions) {
      if (operationPosition.ban) continue;

      const operation = operations.get(operationPosition.operation_id);
      const operationId = Number(operation?.name);
      const assignments = operationPosition.assignments?.length
        ? operationPosition.assignments.filter(assignment => !assignment.ban)
        : [{ user_id: operationPosition.user_id, quantity: position.quantity }];

      for (const assignment of assignments) {
        // Приход может обнулить исходную долю, сохранив ресурс для возврата.
        if (Number(assignment.quantity) === 0) continue;

        const profile = profiles.get(assignment.user_id);
        if (!profile) continue;

        const row = rows.get(profile.id) || {
          id: profile.id,
          login: profile.login,
          tabel: profile.tabel || '',
          positionLength: 0,
          requiredTime: 0,
          operations: []
        };

        // Общий счётчик не зависит от числа операций или станков этого сотрудника в сущности.
        if (!countedUsers.has(profile.id)) {
          row.positionLength++;
          countedUsers.add(profile.id);
        }
        rows.set(profile.id, row);

        // Сохраняем исполнителя и при отсутствии техпроцесса, как в прежней карточке.
        if (!operation) continue;

        const requiredTime = worksHors(operation, Number(assignment.quantity));
        row.requiredTime += requiredTime;
        if (!operationId) continue;

        const userOperations =
          operationsByUser.get(profile.id) ||
          new Map<number, ITaskByUserOperation>();
        const userOperation = userOperations.get(operationId) || {
          id: operationId,
          name: String(operation.full_name || operation.name),
          positionLength: 0,
          requiredTime: 0
        };
        const positionKey = `${profile.id}:${operationId}`;

        // В строке типа операции одна сущность также учитывается только один раз.
        if (!countedUserOperations.has(positionKey)) {
          userOperation.positionLength++;
          countedUserOperations.add(positionKey);
        }
        userOperation.requiredTime += requiredTime;
        userOperations.set(operationId, userOperation);
        operationsByUser.set(profile.id, userOperations);
      }
    }
  }

  // Сортировка и идентификаторы ссылок совпадают с прежней таблицей сотрудников.
  for (const row of rows.values()) {
    row.operations = Array.from(
      operationsByUser.get(row.id)?.values() || []
    ).sort((left, right) => left.name.localeCompare(right.name));
  }

  return Array.from(rows.values()).sort((left, right) =>
    (left.login || '').localeCompare(right.login || '')
  );
}
