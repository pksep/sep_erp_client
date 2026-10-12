import { acceptHMRUpdate, defineStore } from 'pinia';
import useBoardApi from '@/api/board';
import { useAuthStore } from '@/stores/auth';
import type {
  ITaskActivityCounts,
  ITaskActivityEvent,
  ITaskActivityReadBoundary
} from '@/views/TaskBoard/interface/task-activity';

const api = useBoardApi();

export const useTaskActivityStore = defineStore('task-activity', {
  state: () => ({
    counts: { total: 0, projects: {} } as ITaskActivityCounts,
    events: [] as ITaskActivityEvent[],
    nextCursor: null as number | null,
    feedActive: false,
    feedLoaded: false,
    loading: false,
    loadingMore: false,
    error: '',
    revision: 0,
    requestId: 0,
    feedRequestId: 0,
    feedRefreshing: false,
    readRequestId: 0,
    pendingReads: 0,
    pendingReadIds: {} as Record<number, number>,
    readBoundaries: {} as Record<number, ITaskActivityReadBoundary>,
    deferredFeedRefresh: false
  }),
  actions: {
    /** Смена аккаунта очищает счётчики и отменяет применение старых ответов. */
    resetSessionState(): void {
      this.revision += 1;
      this.requestId += 1;
      this.feedRequestId += 1;
      this.feedRefreshing = false;
      this.counts = { total: 0, projects: {} };
      this.events = [];
      this.nextCursor = null;
      this.feedLoaded = false;
      this.loading = false;
      this.loadingMore = false;
      this.error = '';
      this.pendingReads = 0;
      this.pendingReadIds = {};
      this.readBoundaries = {};
      this.deferredFeedRefresh = false;
    },

    /** Обновляет счётчики; историю загружает только пока её панель видна. */
    async refresh(includeFeed = true): Promise<void> {
      // Уже начатая загрузка истории также сверяет счётчики; прочтение не отменяет её.
      if (!includeFeed && this.feedRefreshing) return;
      // Старое чтение не должно возвращать счётчик, уже уменьшенный пользователем.
      if (this.pendingReads) {
        this.deferredFeedRefresh ||= includeFeed && this.feedActive;

        return;
      }

      const revision = this.revision;
      const sessionRevision = useAuthStore()._sessionRevision;
      const requestId = ++this.requestId;
      const withFeed = this.feedActive && includeFeed;
      this.feedRefreshing = withFeed;
      if (withFeed) this.feedRequestId += 1;
      this.loading = withFeed && !this.feedLoaded;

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

      if (counts.ok && counts.data) {
        this.counts = {
          total: counts.data.total,
          projects: { ...counts.data.projects }
        };
      }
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
          this.feedLoaded = true;
        }
      }
      this.loading = false;
      this.feedRefreshing = false;
    },

    /** Продолжает серверную cursor-страницу без дублей и ответов прошлой сессии. */
    async loadMore(): Promise<void> {
      if (!this.nextCursor || this.loadingMore) return;
      const revision = this.revision;
      const requestId = this.feedRequestId;
      const cursor = this.nextCursor;
      this.loadingMore = true;
      const result = await api.fetchTaskActivity(cursor);
      if (revision !== this.revision) return;
      this.loadingMore = false;
      if (requestId !== this.feedRequestId || cursor !== this.nextCursor)
        return;
      if (!result.ok || !result.data) {
        this.error = 'Не удалось загрузить историю изменений';
        return;
      }
      const ids = new Set(this.events.map(event => event.id));
      for (const event of result.data.items) {
        const boundary = this.readBoundaries[event.taskId];
        if (boundary && event.id <= boundary.throughEventId)
          event.readAt = boundary.readAt;
      }
      this.events = [
        ...this.events,
        ...result.data.items.filter(event => !ids.has(event.id))
      ];
      this.nextCursor = result.data.nextCursor;
    },

    /** Просмотр ленты или успешно открытая задача снимают счётчик без перезагрузки истории. */
    async markTaskRead(
      taskId: number,
      throughEventId: number
    ): Promise<boolean> {
      const revision = this.revision;
      const sessionRevision = useAuthStore()._sessionRevision;
      const readRequestId = ++this.readRequestId;
      const viewed = this.events.filter(
        event =>
          event.taskId === taskId && event.id <= throughEventId && !event.readAt
      );
      const readAt = new Date().toISOString();

      this.pendingReads += 1;
      this.deferredFeedRefresh ||= this.feedRefreshing;
      this.feedRefreshing = false;
      this.requestId += 1;
      this.loading = false;

      // Меняем только прочтение существующих записей: renderer и положение прокрутки сохраняются.
      for (const event of viewed) {
        event.readAt = readAt;
        this.pendingReadIds[event.id] = readRequestId;
        this.counts.projects[event.projectId] = Math.max(
          0,
          (this.counts.projects[event.projectId] || 0) - 1
        );
      }
      this.counts.total = Math.max(0, this.counts.total - viewed.length);

      let saved = false;

      try {
        const result = await api.readTaskActivity(taskId, throughEventId);
        if (
          revision !== this.revision ||
          sessionRevision !== useAuthStore()._sessionRevision
        )
          return false;

        saved = result.ok;
        if (result.status === 401 || result.status === 403) {
          this.resetSessionState();

          return false;
        }

        if (saved) {
          const boundary = this.readBoundaries[taskId];
          if (!boundary || boundary.throughEventId < throughEventId) {
            this.readBoundaries[taskId] = { throughEventId, readAt };
          }
          for (const event of this.events) {
            if (event.taskId !== taskId || event.id > throughEventId) continue;
            event.readAt = readAt;
            delete this.pendingReadIds[event.id];
          }
        }
      } catch {
        // Неопределённый сетевой результат не выдаём за подтверждённое прочтение.
        saved = false;
      } finally {
        if (
          revision === this.revision &&
          sessionRevision === useAuthStore()._sessionRevision
        ) {
          // Отказ одной записи не откатывает более позднее подтверждённое прочтение.
          if (!saved) {
            for (const event of viewed) {
              if (this.pendingReadIds[event.id] !== readRequestId) continue;
              event.readAt = null;
              delete this.pendingReadIds[event.id];
              this.counts.projects[event.projectId] =
                (this.counts.projects[event.projectId] || 0) + 1;
              this.counts.total += 1;
            }
          }

          this.pendingReads -= 1;
          if (!this.pendingReads) {
            const includeFeed = this.deferredFeedRefresh;
            this.deferredFeedRefresh = false;
            // Сервер также учитывает более старые события этой задачи, ещё не загруженные в ленту.
            await this.refresh(includeFeed);
          }
        }
      }

      return saved;
    }
  }
});

// Обновление уже открытой dev-вкладки сохраняет текущую ленту и новые действия store.
if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useTaskActivityStore, import.meta.hot)
  );
}
