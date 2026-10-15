import type {
  ITaskFieldIdentity,
  ITaskFieldPermissions
} from '../interface/task-field-permissions';

/** Создание остаётся прежним; неизвестная идентичность не открывает чужие поля. */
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
  const assignee = !!userId && task.assigneeIds.includes(userId);

  return {
    canEditFields: creator,
    canEditDescription: creator || assignee,
    canEditDueDate: creator,
    canEditStartDate: creator || assignee
  };
}
