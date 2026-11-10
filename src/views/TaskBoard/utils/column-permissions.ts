import type { TColumnMovePermission } from '../interface/column-status';
import type { ITaskFieldIdentity } from '../interface/task-field-permissions';
import { getTaskFieldPermissions } from './task-field-permissions';

/** Право отправить задачу в архив не передаётся обычным исполнителям. */
export function canArchiveTask(
  task: ITaskFieldIdentity,
  userId: string | null
): boolean {
  return getTaskFieldPermissions(task, userId).canEditAssignees;
}

export const COLUMN_MOVE_PERMISSION_OPTIONS = [
  { key: 'any_actions', value: 'Любые действия' },
  { key: 'creators_only', value: 'Могут двигать только контроллеры' }
] as const;

/** Старые колонки без настройки сохраняют прежнее разрешение на перемещение. */
export function normalizeColumnMovePermission(
  value: unknown
): TColumnMovePermission {
  return (
    COLUMN_MOVE_PERMISSION_OPTIONS.find(option => option.key === value)?.key ??
    'any_actions'
  );
}
