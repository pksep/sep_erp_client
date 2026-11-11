import type {
  ITaskFieldIdentity,
  ITaskFieldPermissions
} from '../interface/task-field-permissions';

/** Настройка проекта открывает значения атрибутов, не передавая права контроллера. */
export function getTaskFieldPermissions(
  task: ITaskFieldIdentity | null | undefined,
  userId: string | null,
  attributesOwnerOnly = true,
  readOnly = false
): ITaskFieldPermissions {
  // Проекция планирования никогда не передаёт права контроллера или исполнителя.
  if (readOnly) {
    return {
      canEditFields: false,
      canEditAssignees: false,
      canEditAttributes: false,
      canEditDescription: false,
      canEditDueDate: false,
      canEditStartDate: false
    };
  }

  if (!task?.id) {
    return {
      canEditFields: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    };
  }

  const creatorId = task.createdById;
  const creator =
    !!userId &&
    typeof creatorId === 'number' &&
    Number.isSafeInteger(creatorId) &&
    creatorId > 0 &&
    String(creatorId) === userId;
  const controller =
    task.controllerIds === undefined
      ? creator
      : !!userId && task.controllerIds.includes(userId);
  const assignee = !!userId && task.assigneeIds.includes(userId);
  const attributes = controller || (attributesOwnerOnly === false && !!userId);

  return {
    canEditFields: controller,
    canEditAssignees:
      controller || (!!userId && (task.responsibleIds ?? []).includes(userId)),
    canEditAttributes: attributes,
    canEditDescription: true,
    canEditDueDate: attributes,
    canEditStartDate: attributes || assignee
  };
}
