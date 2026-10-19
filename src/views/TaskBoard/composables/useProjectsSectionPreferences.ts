import { reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import type {
  IProjectsSectionPreferences,
  TProjectsCollapsibleSection
} from '../interface/projects-section';

const sections: TProjectsCollapsibleSection[] = [
  'AllProjects',
  'MyProjects',
  'created',
  'assigned'
];

/** Запоминает только раскрытие блоков, отдельно от данных и прав каждого аккаунта. */
export function useProjectsSectionPreferences(): IProjectsSectionPreferences {
  const auth = useAuthStore();
  const opened = reactive<Record<TProjectsCollapsibleSection, boolean>>({
    AllProjects: true,
    MyProjects: true,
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

  return { isOpen, remember };
}
