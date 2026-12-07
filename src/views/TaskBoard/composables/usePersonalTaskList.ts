import { onUnmounted, reactive, ref, watch, type Ref } from 'vue';
import { useRoute } from 'vue-router';
import { normalizeColumnStatus } from '../utils/column-status';
import useBoardApi, { extractBoardApiError } from '@/api/board';
import { useAuthStore } from '@/stores/auth';
import { mapTaskBoardTask, useTaskBoardStore } from '@/stores/task-board';
import { useBoardNotifications } from './useBoardNotifications';
import type {
  IPersonalTaskList,
  IPersonalTaskListState,
  IPersonalTaskQuery,
  TPersonalTaskScope
} from '../interface/personal-task';

/** Независимый список не меняет выбранный проект, доску и страницы её колонок. */
export function usePersonalTaskList(
  scope: TPersonalTaskScope,
  query: Ref<IPersonalTaskQuery> = ref({})
): IPersonalTaskList {
  const api = useBoardApi();
  const auth = useAuthStore();
  const board = useTaskBoardStore();
  const route = useRoute();
  const { showError } = useBoardNotifications();
  const state = reactive<IPersonalTaskListState>({
    total: null,
    items: [],
    columnOptions: null,
    offset: 0,
    hasMore: true,
    loading: false,
    failed: false,
    initialized: false
  });
  let generation = 0;
  let pendingListUpdate = false;

  /** Только одна порция одновременно; ответ прежней сессии никогда не попадает в новый список. */
  async function loadMore(): Promise<void> {
    if (state.loading || state.failed || !state.hasMore) return;
    const currentGeneration = generation;
    state.loading = true;

    try {
      const result = await api.fetchPersonalTasks(
        scope,
        state.offset,
        50,
        query.value
      );
      if (currentGeneration !== generation) return;
      if (!result.ok)
        throw new Error(
          extractBoardApiError(result.data, 'Не удалось получить задачи')
        );

      const existing = new Set(state.items.map(item => item.task.id));
      state.items.push(
        ...result.data.items
          .filter(item => !existing.has(item.task.id))
          .map(item => ({
            ...item,
            columnStatus: normalizeColumnStatus(item.columnStatus),
            task: mapTaskBoardTask(item.task)
          }))
      );
      // Общее число приходит с той же страницей, без отдельного запроса.
      if (state.offset === 0 && result.data.total !== undefined)
        state.total = result.data.total;
      if (state.offset === 0 && result.data.columnOptions)
        state.columnOptions = result.data.columnOptions;
      state.offset = result.data.offset;
      state.hasMore = result.data.hasMore;
    } catch (error) {
      if (currentGeneration !== generation) return;
      state.failed = true;
      showError(
        error instanceof Error ? error.message : 'Не удалось получить задачи'
      );
    } finally {
      if (currentGeneration === generation) {
        state.loading = false;
        state.initialized = true;
      }
    }
  }

  /** Смена фильтра отменяет применение старой страницы и начинает отбор с начала. */
  async function reload(): Promise<void> {
    pendingListUpdate = false;
    generation += 1;
    Object.assign(state, {
      total: null,
      items: [],
      offset: 0,
      hasMore: true,
      loading: false,
      failed: false,
      initialized: false
    });
    await loadMore();
  }

  watch(
    [() => auth._sessionRevision, query],
    ([revision], [previousRevision]) => {
      if (revision !== previousRevision) state.columnOptions = null;
      void reload();
    },
    { immediate: true, flush: 'sync' }
  );

  // Загрузка и закрытие карточки меняют содержимое доски даже при простом просмотре.
  // Обновляем список после реальных правок, когда пользователь вернулся из карточки.
  watch(
    [
      () => board.taskSnapshotRevision,
      () => board.columnCatalogRevision,
      () => route.query.task
    ],
    ([tasks, columns, openTask], [previousTasks, previousColumns]) => {
      if (tasks !== previousTasks || columns !== previousColumns)
        pendingListUpdate = true;
      if (!openTask && pendingListUpdate) void reload();
    }
  );

  onUnmounted(() => {
    generation += 1;
  });

  return { state, loadMore, reload };
}
