import { reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import type {
  IProjectsSectionPreferences,
  TProjectsCollapsibleSection
} from '../interface/projects-section';
import type {
  TPersonalTaskFilters,
  TPersonalTaskScope
} from '../interface/personal-task';

const sections: TProjectsCollapsibleSection[] = [
  'AllProjects',
  'created',
  'assigned'
];

/** Запоминает раскрытие блоков и фильтры для текущего аккаунта. */
export function useProjectsSectionPreferences(): IProjectsSectionPreferences {
  const auth = useAuthStore();
  const opened = reactive<Record<TProjectsCollapsibleSection, boolean>>({
    AllProjects: true,
    created: true,
    assigned: true
  });
  /** Отдельный ключ не позволяет независимым блокам перезаписать соседний выбор. */
  function storageKey(section: TProjectsCollapsibleSection): string {
    return `task-board-projects-section:${auth.getAuth?.id}:${section}`;
  }

  watch(
    () => [auth.getAuth?.id, auth._sessionRevision],
    () => {
      for (const section of sections) {
        opened[section] = true;
        if (!auth.getAuth?.id) continue;

        try {
          opened[section] =
            localStorage.getItem(storageKey(section)) !== 'closed';
        } catch {
          // Недоступное хранилище не блокирует стандартный аккордеон.
        }
      }
    },
    { immediate: true, flush: 'sync' }
  );

  /** Неизвестные и отсутствующие предпочтения сохраняют прежний раскрытый вид. */
  function isOpen(section: TProjectsCollapsibleSection): boolean {
    return opened[section];
  }

  /** Использует настоящее состояние details после стандартного события toggle. */
  function remember(section: TProjectsCollapsibleSection, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLDetailsElement)) return;
    opened[section] = target.open;
    if (!auth.getAuth?.id) return;

    try {
      localStorage.setItem(
        storageKey(section),
        target.open ? 'open' : 'closed'
      );
    } catch {
      // Выбор работает в текущем экране даже без сохранения на устройстве.
    }
  }

  /** Самостоятельный фильтр для каждого блока и аккаунта. */
  function filterStorageKey(scope: TPersonalTaskScope): string {
    return `task-board-personal-filters:${auth.getAuth?.id}:${scope}`;
  }

  /** Отбрасывает повреждённые, повторяющиеся и недопустимые идентификаторы. */
  function readIds(value: unknown): number[] {
    if (!Array.isArray(value)) return [];

    return [
      ...new Set(
        value.filter(
          (id): id is number =>
            typeof id === 'number' &&
            Number.isInteger(id) &&
            id > 0 &&
            id <= 2147483647
        )
      )
    ];
  }

  /** Читает набор до первого запроса списка, не перенося настройки между аккаунтами. */
  function readFilters(scope: TPersonalTaskScope): TPersonalTaskFilters {
    const empty = { projectIds: [], columnIds: [], assigneeIds: [] };
    if (!auth.getAuth?.id) return empty;

    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(filterStorageKey(scope)) ?? 'null'
      );
      if (!saved || typeof saved !== 'object') return empty;

      return {
        projectIds: readIds('projectIds' in saved ? saved.projectIds : null),
        columnIds: readIds('columnIds' in saved ? saved.columnIds : null),
        assigneeIds: readIds('assigneeIds' in saved ? saved.assigneeIds : null)
      };
    } catch {
      return empty;
    }
  }

  /** Сохраняет итоговый набор вместе со сбросом зависимых фильтров. */
  function rememberFilters(
    scope: TPersonalTaskScope,
    filters: TPersonalTaskFilters
  ): void {
    if (!auth.getAuth?.id) return;

    try {
      localStorage.setItem(filterStorageKey(scope), JSON.stringify(filters));
    } catch {
      // Фильтры работают и без доступного хранилища.
    }
  }

  return { isOpen, remember, readFilters, rememberFilters };
}
