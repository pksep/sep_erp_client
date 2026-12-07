import { onScopeDispose, reactive, watch } from 'vue';
import useBoardApi from '@/api/board';
import useDetal from '@/api/detal';
import useCbed from '@/api/cbed';
import useProduct from '@/api/product';
import { useTaskBoardStore } from '@/stores/task-board';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';
import type {
  IExecutorBoardTask,
  IExecutorBoardTaskEntityGroup,
  IExecutorBoardTasksModel,
  IExecutorBoardTasksState
} from '../interface/executor-board-tasks';

/** Загружает все страницы назначений без обхода проектов, досок и отдельных карточек. */
export const useExecutorBoardTasks = (): IExecutorBoardTasksModel => {
  const { fetchExecutorTasks } = useBoardApi();
  const { fetchGetDetal } = useDetal();
  const { fetchById: fetchCbed } = useCbed();
  const { fetchById: fetchProduct } = useProduct();
  const board = useTaskBoardStore();
  const state = reactive<IExecutorBoardTasksState>({
    tasks: [],
    loading: false,
    initialized: false,
    failed: false
  });
  let revision = 0;
  let currentUserId = 0;
  let refreshTimer: ReturnType<typeof setTimeout> | undefined;

  /** Читает каждую прикреплённую сущность один раз за обновление списка. */
  const loadEntities = async (tasks: IExecutorBoardTask[]): Promise<void> => {
    const entities = new Map<string, IExecutorBoardTaskEntityGroup>();
    for (const task of tasks) {
      const entity = task.linkedEntity;
      if (!entity) continue;

      const key = `${entity.type}:${entity.id}`;
      const group = entities.get(key);
      if (group) {
        // Как и прежний Map, сохраняем последний снимок при первом месте ключа.
        group.entity = entity;
        group.tasks.push(task);
      } else {
        entities.set(key, { entity, tasks: [task] });
      }
    }

    // Недоступная сущность не должна скрывать задачу и другие строки.
    await Promise.allSettled(
      [...entities.values()].map(async ({ entity, tasks: entityTasks }) => {
        const data =
          entity.type === 'detal'
            ? await fetchGetDetal({ id: entity.id, modelsInclude: [] })
            : entity.type === 'cbed'
              ? await fetchCbed({
                  id: entity.id,
                  isExtension: false,
                  modelsInclude: []
                })
              : await fetchProduct({ id: entity.id, modelsInclude: [] });

        for (const task of entityTasks) {
          task.linkedEntity = { ...entity, designation: data.designation };
          task.linkedEntityImage = data.ava_path;
        }
      })
    );
  };

  /** Отбрасывает запоздалый ответ при смене исполнителя или уходе со страницы. */
  const reload = async (erpUserId: number): Promise<void> => {
    const requestRevision = ++revision;
    if (currentUserId !== erpUserId) {
      // Только смена исполнителя начинает новую первичную загрузку страницы.
      state.tasks = [];
      state.initialized = false;
    }
    currentUserId = erpUserId;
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

        // Статус и проект нужны для видимости и штатного модального окна.
        response.data.items.forEach(
          ({
            task,
            projectId,
            projectPrefix,
            displayContext,
            columnStatus,
            isProductionInProgress,
            taskPermissions,
            canReadTask
          }) =>
            tasks.set(task.id, {
              ...task,
              projectId,
              projectPrefix,
              displayContext,
              columnStatus,
              isProductionInProgress,
              taskPermissions,
              canReadTask
            })
        );

        if (!response.data.hasMore) break;
        if (response.data.offset <= offset) {
          throw new Error('Board pagination did not advance');
        }

        offset = response.data.offset;
      }

      const loaded = [...tasks.values()];
      await loadEntities(loaded);
      if (requestRevision === revision) state.tasks = loaded;
    } catch {
      // Не выдаём частично загруженный список за полный и не затрагиваем строки ПЗ.
      if (requestRevision === revision) state.failed = true;
    } finally {
      if (requestRevision === revision) {
        // Фоновые обновления не должны повторно вставлять блок загрузки над таблицей.
        state.initialized = true;
        state.loading = false;
      }
    }
  };

  /** После сохранения/переноса в штатном store перечитывает доступ и назначения. */
  const scheduleRefresh = (): void => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      void reload(currentUserId);
    }, 150);
  };

  watch(
    () => [
      board.tasks
        .map(
          task =>
            `${task.id}:${task.updatedAt}:${task.columnId}:${task.isArchived}`
        )
        .join(','),
      board.columns.map(column => `${column.id}:${column.status}`).join(',')
    ],
    scheduleRefresh
  );

  /** Подхватывает изменения других досок и вкладок, когда страница видима. */
  const refreshVisible = (): void => {
    if (!document.hidden && !state.loading) void reload(currentUserId);
  };

  const interval = setInterval(refreshVisible, 20000);
  document.addEventListener('visibilitychange', refreshVisible);
  window.addEventListener('focus', refreshVisible);

  onScopeDispose(() => {
    // Ответы запросов закрытой страницы больше не применяются.
    revision += 1;
    clearTimeout(refreshTimer);
    clearInterval(interval);
    document.removeEventListener('visibilitychange', refreshVisible);
    window.removeEventListener('focus', refreshVisible);
  });

  return { state, reload };
};
