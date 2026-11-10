import { onScopeDispose, ref, shallowReactive, watch } from 'vue';
import { mapTaskBoardTask } from '@/stores/task-board';
import { normalizeColumnStatus } from '../utils/column-status';
import type {
  IGanttData,
  IGanttDataSource,
  IGanttProjectState
} from '../interface/projects-gantt';

/** Загружает только снимки Ганта, не смешивая разные фильтры и пользовательские сессии. */
export function useProjectsGanttData(source: IGanttDataSource): IGanttData {
  const projectStates = shallowReactive<Record<number, IGanttProjectState>>({});
  const expanded = ref(new Set<number>());
  let generation = 0;
  let previousScope = '';

  /** Не позволяет позднему ответу вернуть задачи старого аккаунта или фильтра. */
  function isCurrentRequest(version: number, projectId: number): boolean {
    return (
      version === generation &&
      source.projects().some(project => project.id === projectId)
    );
  }

  /** Публикует готовый упорядоченный снимок проекта одной заменой состояния. */
  async function loadProject(
    projectId: number,
    withTasks = true,
    refresh = false
  ): Promise<void> {
    const previous = projectStates[projectId];
    if (
      previous?.loading ||
      (!refresh && withTasks && previous?.loaded && !previous.error)
    )
      return;

    const version = generation;
    const selected = source.assigneeIds();
    const assigneeIds = selected.filter(id => /^\d+$/.test(id));
    const requestedTasks = withTasks || expanded.value.has(projectId);
    projectStates[projectId] = {
      tasks: refresh ? previous?.tasks ?? [] : [],
      count: previous?.count ?? null,
      loading: true,
      loaded: refresh ? previous?.loaded ?? false : false,
      error: false
    };

    // Не превращаем ещё не разрешённый «Я» в запрос всех задач проекта.
    if (selected.length && !assigneeIds.length) return;

    try {
      const result = await source.fetchProject(projectId, {
        assigneeIds,
        summaryOnly: !requestedTasks
      });
      if (!isCurrentRequest(version, projectId)) return;
      if (!result.ok || !result.data || !Array.isArray(result.data.items)) {
        throw new Error('gantt');
      }

      projectStates[projectId] = {
        tasks: result.data.items.map(item => ({
          task: mapTaskBoardTask(item),
          boardId: item.boardId,
          columnStatus: normalizeColumnStatus(item.columnStatus),
          columnColor: item.columnColor ?? null
        })),
        count: result.data.total,
        loading: false,
        loaded: requestedTasks,
        error: false
      };
    } catch {
      if (isCurrentRequest(version, projectId)) {
        projectStates[projectId] = {
          ...projectStates[projectId],
          loading: false,
          error: true
        };
      }
    }

    // Проект мог быть раскрыт во время чтения его счётчика.
    if (
      isCurrentRequest(version, projectId) &&
      !requestedTasks &&
      expanded.value.has(projectId) &&
      !projectStates[projectId].error
    ) {
      await loadProject(projectId);
    }
  }

  /** Перечитывает выбранных исполнителей, сохраняя раскрытие групп при смене фильтра. */
  async function initializeProjects(scope: string): Promise<void> {
    const version = ++generation;
    for (const id of Object.keys(projectStates))
      delete projectStates[Number(id)];

    if (scope !== previousScope) {
      previousScope = scope;
      expanded.value = new Set(
        source
          .projects()
          .slice(0, 2)
          .map(project => project.id)
      );
      source.onReset();
    }

    const projects = [...source.projects()];
    for (let index = 0; index < projects.length; index += 2) {
      await Promise.all(
        projects
          .slice(index, index + 2)
          .map(project =>
            loadProject(project.id, expanded.value.has(project.id))
          )
      );
      if (version !== generation) return;
    }
  }

  watch(
    [
      () =>
        `${source.sessionRevision()}:${source
          .projects()
          .map(project => project.id)
          .join(',')}`,
      () => JSON.stringify([...new Set(source.assigneeIds())].sort())
    ],
    ([scope]) => {
      void initializeProjects(scope);
    },
    { immediate: true }
  );

  onScopeDispose(() => {
    generation += 1;
  });

  return { projectStates, expanded, loadProject };
}
