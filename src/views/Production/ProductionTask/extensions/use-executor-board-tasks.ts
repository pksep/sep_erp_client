import { onScopeDispose, reactive } from 'vue';
import useBoardApi from '@/api/board';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';
import type {
  IExecutorBoardTask,
  IExecutorBoardTasksModel,
  IExecutorBoardTasksState
} from '../interface/executor-board-tasks';

/** Загружает все страницы назначений без обхода проектов, досок и отдельных карточек. */
export const useExecutorBoardTasks = (): IExecutorBoardTasksModel => {
  const { fetchExecutorTasks } = useBoardApi();
  const state = reactive<IExecutorBoardTasksState>({
    tasks: [],
    loading: false,
    failed: false
  });
  let revision = 0;

  /** Отбрасывает запоздалый ответ при смене исполнителя или уходе со страницы. */
  const reload = async (erpUserId: number): Promise<void> => {
    const requestRevision = ++revision;
    state.tasks = [];
    state.failed = false;
    state.loading = false;

    // Отключённая интеграция не запускает сеть и не мешает загрузке ERP.
    if (!IS_BOARD_SERVICE_ENABLED || !erpUserId) return;

    state.loading = true;

    try {
      const tasks = new Map<number, IExecutorBoardTask>();
      let offset = 0;

      while (requestRevision === revision) {
        const response = await fetchExecutorTasks(erpUserId, offset);

        // Старый ответ не должен показывать задачи предыдущего пользователя.
        if (requestRevision !== revision) return;
        if (!response.ok) throw new Error('Board tasks unavailable');

        // Сохраняем расположение для штатной прямой ссылки на карточку задачи.
        response.data.items.forEach(({ task, projectId }) =>
          tasks.set(task.id, { ...task, projectId })
        );

        if (!response.data.hasMore) break;
        if (response.data.offset <= offset) {
          throw new Error('Board pagination did not advance');
        }

        offset = response.data.offset;
      }

      state.tasks = [...tasks.values()];
    } catch {
      // Не выдаём частично загруженный список за полный и не затрагиваем строки ПЗ.
      if (requestRevision === revision) state.failed = true;
    } finally {
      if (requestRevision === revision) state.loading = false;
    }
  };

  onScopeDispose(() => {
    // Ответы запросов закрытой страницы больше не применяются.
    revision += 1;
  });

  return { state, reload };
};
