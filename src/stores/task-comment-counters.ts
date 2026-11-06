import { defineStore } from 'pinia';
import { reactive, watch } from 'vue';
import { useAuthStore } from './auth';
import useBoardApi from '@/api/board';
import type { TPersonalTaskScope } from '@/views/TaskBoard/interface/personal-task';
import type {
  ICommentCounter,
  ICommentCountersState,
  ICommentCounterScope
} from '@/components/Comments/interfaces/comment-counter';

/** Пустое состояние не выдаётся пользователю за загруженный нулевой счётчик. */
function emptyScope(): ICommentCounterScope {
  return {
    total: 0,
    unread: 0,
    taskIds: [],
    tasks: {},
    loaded: false,
    loading: false
  };
}

export const useTaskCommentCountersStore = defineStore(
  'task-comment-counters',
  () => {
    const auth = useAuthStore();
    const api = useBoardApi();
    const state = reactive<ICommentCountersState>({
      scopes: { created: emptyScope(), assigned: emptyScope() },
      tasks: {}
    });
    let generation = 0;
    let readRevision = 0;
    const pending = new Set<number>();
    const queued = new Set<number>();
    const refreshingTasks = new Set<number>();

    watch(
      () => auth._sessionRevision,
      () => {
        generation += 1;
        readRevision += 1;
        pending.clear();
        queued.clear();
        refreshingTasks.clear();
        state.tasks = {};
        state.scopes = { created: emptyScope(), assigned: emptyScope() };
      },
      { immediate: true, flush: 'sync' }
    );

    /** Обновляет загруженные карточки пакетами, сохраняя последнюю успешную сумму. */
    async function refreshTasks(taskIds: number[]): Promise<void> {
      const ids = [...new Set(taskIds)].filter(id => !refreshingTasks.has(id));
      const version = generation;
      const boundary = readRevision;

      // Параллельная дозагрузка колонок не запрашивает одну карточку дважды.
      ids.forEach(id => refreshingTasks.add(id));

      try {
        for (let offset = 0; offset < ids.length; offset += 500) {
          const batch = ids.slice(offset, offset + 500);
          const response = await api.fetchTaskCommentCounters(batch);

          // Ответ старой сессии или снимок до прочтения не откатывает новые данные.
          if (version !== generation || boundary !== readRevision) return;
          if (!response.ok) continue;

          const counters = new Map(
            response.data.tasks.map(item => [item.taskId, item])
          );

          for (const taskId of batch) {
            const counter = counters.get(taskId);
            state.tasks[taskId] = {
              total: counter?.total ?? 0,
              unread: counter?.unread ?? 0
            };
          }
        }
      } catch {
        // Временный сбой не заменяет подтверждённые значения нулями.
      } finally {
        if (version === generation) {
          ids.forEach(id => refreshingTasks.delete(id));
        }
      }
    }

    /** Фоновое обновление не удаляет счётчики и не включает загрузку списков. */
    async function refresh(scope: TPersonalTaskScope): Promise<void> {
      const entry = state.scopes[scope];
      if (entry.loading) return;
      const version = generation;
      const boundary = readRevision;
      entry.loading = true;

      try {
        const response = await api.fetchPersonalCommentCounters(scope);
        if (version !== generation || boundary !== readRevision || !response.ok)
          return;
        entry.total = response.data.total;
        entry.unread = response.data.unread;
        entry.taskIds = response.data.taskIds;
        entry.tasks = Object.fromEntries(
          response.data.tasks.map(item => [
            item.taskId,
            { total: item.total, unread: item.unread }
          ])
        );
        Object.assign(state.tasks, entry.tasks);
        for (const taskId of entry.taskIds) {
          if (!entry.tasks[taskId])
            state.tasks[taskId] = { total: 0, unread: 0 };
        }
        entry.loaded = true;
      } catch {
        // При временном сбое последнее подтверждённое значение сохраняется.
      } finally {
        if (version === generation) {
          entry.loading = false;
          if (boundary !== readRevision) void refresh(scope);
        }
      }
    }

    /** Обновляет только открытую задачу и её вклад в суммы, без повторной загрузки списков. */
    async function markTaskRead(taskId: number): Promise<void> {
      if (pending.has(taskId)) {
        queued.add(taskId);
        return;
      }
      const version = generation;
      pending.add(taskId);
      readRevision += 1;

      try {
        const response = await api.readTaskComments(taskId);
        if (version !== generation || !response.ok) return;

        for (const item of response.data.tasks) {
          if (item.taskId !== taskId) continue;
          for (const entry of Object.values(state.scopes)) {
            if (!entry.loaded || !entry.taskIds.includes(taskId)) continue;
            const old = entry.tasks[taskId] ?? { total: 0, unread: 0 };
            entry.total = Math.max(0, entry.total + item.total - old.total);
            entry.unread = Math.max(0, entry.unread + item.unread - old.unread);
            entry.tasks[taskId] = { total: item.total, unread: item.unread };
          }
          state.tasks[taskId] = { total: item.total, unread: item.unread };
        }
      } catch {
        // Неуспешное прочтение не обнуляет счётчик локально.
      } finally {
        if (version === generation) {
          readRevision += 1;
          pending.delete(taskId);
          if (queued.delete(taskId)) void markTaskRead(taskId);
        }
      }
    }

    /** Все строки одной задачи используют один подтверждённый снимок. */
    function taskCounter(taskId: number): ICommentCounter | undefined {
      return state.tasks[taskId];
    }

    return { state, refresh, refreshTasks, markTaskRead, taskCounter };
  }
);
