import type {
  ITaskFieldIdentity,
  ITaskFieldPermissions
} from '../interface/task-field-permissions';

/** Описание доступно всем с доступом к задаче; остальные поля сохраняют свои правила. */
export function getTaskFieldPermissions(
  task: ITaskFieldIdentity | null | undefined,
  userId: string | null
): ITaskFieldPermissions {
  if (!task?.id) {
    return {
      canEditFields: true,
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

  return {
    canEditFields: controller,
    canEditDescription: true,
    canEditDueDate: controller,
    canEditStartDate: controller || assignee
  };
}
