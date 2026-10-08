import type { PROJECTS_PERMISSIONS } from './permission-policies';

/** Возврат из архива изменяет существующую запись и не требует права создания. */
export function getBoardRequestAction(
  method?: string,
  path = ''
): keyof typeof PROJECTS_PERMISSIONS {
  if (method === 'DELETE') return 'archive';

  if (method === 'POST') {
    return /^\/(boards|tasks)\/\d+\/restore$/.test(path) ? 'update' : 'create';
  }

  if (method === 'PUT' || method === 'PATCH') return 'update';

  return 'view';
}
