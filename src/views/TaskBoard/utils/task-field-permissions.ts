import type {
  ITaskFieldIdentity,
  ITaskFieldPermissions
} from '../interface/task-field-permissions';
import type { ITaskPermissionRules } from '../interface/project-task-permissions';
import { getProjectTaskRoles } from './project-task-permissions';

/** Вычисляет права на поля из ролей задачи и настроек её проекта. */
export function getTaskFieldPermissions(
  task: ITaskFieldIdentity | null | undefined,
  userId: string | null,
  taskPermissions: ITaskPermissionRules | null = null,
  readOnly = false
): ITaskFieldPermissions {
  // Проекция планирования никогда не передаёт права контроллера или исполнителя.
  if (readOnly) {
    return {
      canEditFields: false,
      canEditTaskManagers: false,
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
      canEditTaskManagers: true,
      canEditAssignees: true,
      canEditAttributes: true,
      canEditDescription: true,
      canEditDueDate: true,
      canEditStartDate: true
    };
  }

  const roles = getProjectTaskRoles(task, userId);
  const controller = roles.includes('controller');
  const assignee = roles.includes('assignee');
  const attributes = roles.some(
    role => taskPermissions?.[role]?.canEditAttributes !== false
  );
  const canEditTaskManagers = controller || attributes;

  return {
    canEditFields: controller,
    canEditTaskManagers,
    canEditAssignees: canEditTaskManagers || roles.includes('responsible'),
    canEditAttributes: attributes,
    canEditDescription: true,
    canEditDueDate: attributes,
    canEditStartDate: attributes || assignee
  };
}
