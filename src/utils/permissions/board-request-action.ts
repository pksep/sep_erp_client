import type { PROJECTS_PERMISSIONS } from './permission-policies';

/** Возврат из архива изменяет существующую запись и не требует права создания. */
export function getBoardRequestAction(
  method?: string,
  path = ''
): keyof typeof PROJECTS_PERMISSIONS {
  // Персональная отметка прочтения не редактирует задачи и доступна читателю проекта.
  if (method === 'PATCH' && path === '/activity/task-feed/read') return 'view';

  if (method === 'DELETE') return 'archive';

  if (method === 'POST') {
    return /^\/(boards|tasks)\/\d+\/restore$/.test(path) ? 'update' : 'create';
  }

  if (method === 'PUT' || method === 'PATCH') return 'update';

  return 'view';
}
