import { reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { normalizeColumnStatus } from '../utils/column-status';
import type { TColumnStatus } from '../interface/column-status';
import type { TPersonalTaskScope } from '../interface/personal-task';
import type {
  IProjectsSectionPreferences,
  TProjectsCollapsibleSection
} from '../interface/projects-section';

const sections: TProjectsCollapsibleSection[] = [
  'AllProjects',
  'created',
  'assigned'
];

/** Запоминает раскрытие и фильтры блоков отдельно от данных и прав каждого аккаунта. */
export function useProjectsSectionPreferences(): IProjectsSectionPreferences {
  const auth = useAuthStore();
  const opened = reactive<Record<TProjectsCollapsibleSection, boolean>>({
    AllProjects: true,
    created: true,
    assigned: true
  });
  const selectedStatuses = reactive<
    Record<TPersonalTaskScope, TColumnStatus[]>
  >({
    created: [],
    assigned: []
  });

  /** Отбрасывает повреждённые значения и приводит старый статус проверки к общему. */
  function normalizeStatuses(values: unknown): TColumnStatus[] {
    if (!Array.isArray(values)) return [];

    return [
      ...new Set(
        values
          .map(normalizeColumnStatus)
          .filter((status): status is TColumnStatus => status !== null)
      )
    ];
  }

  /** Разделы и аккаунты не перезаписывают выбор статусов друг друга. */
  function statusesStorageKey(section: TPersonalTaskScope): string {
    return `task-board-projects-statuses:${auth.getAuth?.id}:${section}`;
  }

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
      for (const section of ['created', 'assigned'] as const) {
        selectedStatuses[section] = [];
        if (!auth.getAuth?.id) continue;

        try {
          const stored: unknown = JSON.parse(
            localStorage.getItem(statusesStorageKey(section)) ?? '[]'
          );
          selectedStatuses[section] = normalizeStatuses(stored);
        } catch {
          // Неисправное хранилище сохраняет прежний отбор по всем статусам.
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

  /** Возвращает восстановленный выбор до первого запроса списка задач. */
  function statuses(section: TPersonalTaskScope): TColumnStatus[] {
    return selectedStatuses[section];
  }

  /** Применяет выбор сразу и запоминает его на этом устройстве для текущего аккаунта. */
  function rememberStatuses(
    section: TPersonalTaskScope,
    values: unknown
  ): void {
    selectedStatuses[section] = normalizeStatuses(values);
    if (!auth.getAuth?.id) return;

    try {
      localStorage.setItem(
        statusesStorageKey(section),
        JSON.stringify(selectedStatuses[section])
      );
    } catch {
      // Закрытый доступ к localStorage не мешает отбирать задачи в текущем окне.
    }
  }

  return { isOpen, remember, statuses, rememberStatuses };
}
