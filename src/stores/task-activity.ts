import { defineStore } from 'pinia';
import useBoardApi from '@/api/board';
import { useAuthStore } from '@/stores/auth';
import type {
  ITaskActivityCounts,
  ITaskActivityEvent
} from '@/views/TaskBoard/interface/task-activity';

const api = useBoardApi();

export const useTaskActivityStore = defineStore('task-activity', {
  state: () => ({
    counts: { total: 0, projects: {} } as ITaskActivityCounts,
    events: [] as ITaskActivityEvent[],
    nextCursor: null as number | null,
    feedActive: false,
    loading: false,
    loadingMore: false,
    error: '',
    revision: 0,
    requestId: 0
  }),
  actions: {
    /** Смена аккаунта очищает счётчики и отменяет применение старых ответов. */
    resetSessionState(): void {
      this.revision += 1;
      this.requestId += 1;
      this.counts = { total: 0, projects: {} };
      this.events = [];
      this.nextCursor = null;
      this.loading = false;
      this.loadingMore = false;
      this.error = '';
    },

    /** Обновляет счётчики; историю загружает только пока её панель видна. */
    async refresh(): Promise<void> {
      const revision = this.revision;
      const sessionRevision = useAuthStore()._sessionRevision;
      const requestId = ++this.requestId;
      const withFeed = this.feedActive;
      this.loading = withFeed && !this.events.length;

      const [counts, feed] = await Promise.all([
        api.fetchTaskActivityCounts(),
        withFeed ? api.fetchTaskActivity() : Promise.resolve(null)
      ]);
      if (
        revision !== this.revision ||
        requestId !== this.requestId ||
        sessionRevision !== useAuthStore()._sessionRevision
      )
        return;

      if (counts.ok && counts.data) this.counts = counts.data;
      // После потери доступа не оставляем ранее загруженные личные записи.
      if (counts.status === 401 || counts.status === 403) {
        this.resetSessionState();
        return;
      }

      if (feed?.status === 401 || feed?.status === 403) {
        this.resetSessionState();
        return;
      }

      if (withFeed && this.feedActive && feed) {
        this.error = feed.ok ? '' : 'Не удалось загрузить историю изменений';
        if (feed.ok && feed.data) {
          this.events = feed.data.items;
          this.nextCursor = feed.data.nextCursor;
        }
      }
      this.loading = false;
    },

    /** Продолжает серверную cursor-страницу без дублей и ответов прошлой сессии. */
    async loadMore(): Promise<void> {
      if (!this.nextCursor || this.loadingMore) return;
      const revision = this.revision;
      const requestId = this.requestId;
      const cursor = this.nextCursor;
      this.loadingMore = true;
      const result = await api.fetchTaskActivity(cursor);
      if (revision !== this.revision) return;
      this.loadingMore = false;
      if (requestId !== this.requestId || cursor !== this.nextCursor) return;
      if (!result.ok || !result.data) {
        this.error = 'Не удалось загрузить историю изменений';
        return;
      }
      const ids = new Set(this.events.map(event => event.id));
      this.events = [
        ...this.events,
        ...result.data.items.filter(event => !ids.has(event.id))
      ];
      this.nextCursor = result.data.nextCursor;
    },

    /** Вызывается только после успешного открытия задачи, не при нажатии на ссылку. */
    async markTaskRead(
      taskId: number,
      throughEventId: number
    ): Promise<boolean> {
      const revision = this.revision;
      const result = await api.readTaskActivity(taskId, throughEventId);
      if (revision !== this.revision) return false;
      if (!result.ok) return false;
      await this.refresh();

      return true;
    }
  }
});
