import type { TProjectsView } from '../interface/projects-view';

/** Явный вид в ссылке важнее предпочтения; повреждённое значение не меняет дефолт. */
export function resolveProjectsView(
  query: unknown,
  stored: unknown
): TProjectsView {
  if (query === 'main' || query === 'gantt') return query;

  return stored === 'gantt' ? 'gantt' : 'main';
}
