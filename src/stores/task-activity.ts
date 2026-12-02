import { acceptHMRUpdate, defineStore } from 'pinia';
import useBoardApi from '@/api/board';
import { useAuthStore } from '@/stores/auth';
import type {
  ITaskActivityCounts,
  ITaskActivityEvent,
  ITaskActivityReadBoundary,
  ITaskActivityReadTarget,
  TTaskActivityScope
} from '@/views/TaskBoard/interface/task-activity';

const api = useBoardApi();

export const useTaskActivityStore = defineStore('task-activity', {
  state: () => ({
    counts: { total: 0, projects: {} } as ITaskActivityCounts,
    events: [] as ITaskActivityEvent[],
    nextCursor: null as number | null,
    scope: 'mine' as TTaskActivityScope,
    newestEventId: 0,
    pendingAfterId: null as number | null,
    inFlightAfterId: null as number | null,
    hasMoreNew: false,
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
    projectReadBoundaries: {} as Record<number, ITaskActivityReadBoundary>,
    deferredFeedRefresh: false,
    pushNotifications: [] as ITaskActivityEvent[],
    notificationCursor: null as number | null,
    notificationBaseline: null as number | null,
    pendingNotificationCursor: null as number | null,
    notificationRefreshing: false,
    hasMoreNotifications: false,
    seenNotificationIds: [] as number[],
    requestedNotificationIds: [] as number[]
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
      this.scope = 'mine';
      this.newestEventId = 0;
      this.pendingAfterId = null;
      this.inFlightAfterId = null;
      this.hasMoreNew = false;
      this.loading = false;
      this.loadingMore = false;
      this.error = '';
      this.pendingReads = 0;
      this.pendingReadIds = {};
      this.readBoundaries = {};
      this.projectReadBoundaries = {};
      this.deferredFeedRefresh = false;
      this.pushNotifications = [];
      this.notificationCursor = null;
      this.notificationBaseline = null;
      this.pendingNotificationCursor = null;
      this.notificationRefreshing = false;
      this.hasMoreNotifications = false;
      this.seenNotificationIds = [];
      this.requestedNotificationIds = [];
    },

    /** Возвращает курсор к конкретному commit либо к видимым событиям после чужого прочтения. */
    invalidateNotification(eventId?: number, readOnly = false): void {
      const cursor = readOnly
        ? this.pushNotifications.length
          ? Math.min(...this.pushNotifications.map(event => event.id)) - 1
          : undefined
        : eventId && Number.isSafeInteger(eventId) && eventId > 0
          ? eventId - 1
          : undefined;

      if (cursor === undefined) return;

      if (
        !readOnly &&
        eventId &&
        !this.requestedNotificationIds.includes(eventId)
      )
        this.requestedNotificationIds.push(eventId);

      // Поздний commit с меньшим ID также должен попасть во всплывающие карточки.
      this.pendingNotificationCursor = Math.min(
        this.pendingNotificationCursor ?? cursor,
        cursor
      );
    },

    /** Читает новые личные события через штатный feed, не меняя выбранный режим истории. */
    async refreshNotifications(): Promise<void> {
      if (this.notificationRefreshing || this.pendingReads) return;

      const revision = this.revision;
      const sessionRevision = useAuthStore()._sessionRevision;
      const readRequestId = this.readRequestId;
      const initializing = this.notificationCursor === null;
      const afterId = initializing
        ? undefined
        : Math.min(
            this.notificationCursor ?? 0,
            this.pendingNotificationCursor ?? this.notificationCursor ?? 0
          );
      const requestedAtStart = new Set(this.requestedNotificationIds);
      this.pendingNotificationCursor = null;
      this.notificationRefreshing = true;
      this.hasMoreNotifications = false;

      try {
        const result = await api.fetchTaskActivity({
          scope: 'notifications',
          afterId
        });

        if (
          revision !== this.revision ||
          sessionRevision !== useAuthStore()._sessionRevision
        )
          return;

        if (result.status === 401 || result.status === 403) {
          this.resetSessionState();

          return;
        }
        if (
          !result.ok ||
          !result.data ||
          this.pendingReads ||
          readRequestId !== this.readRequestId
        ) {
          if (afterId !== undefined)
            this.pendingNotificationCursor = Math.min(
              this.pendingNotificationCursor ?? afterId,
              afterId
            );

          // Ответ, начатый до PATCH, не должен восстанавливать уже прочитанные карточки.
          this.hasMoreNotifications =
            result.ok &&
            !this.pendingReads &&
            readRequestId !== this.readRequestId;

          return;
        }

        const { items, accessibleProjectIds, nextCursor, notificationSince } =
          result.data;

        /** Удаляем старые карточки и после повторного включения разрешения. */
        const allowed = (event: ITaskActivityEvent): boolean => {
          const since =
            event.notificationKind &&
            notificationSince?.[event.notificationKind];
          const occurred =
            typeof event.metadata.commentCreatedAt === 'string'
              ? event.metadata.commentCreatedAt
              : event.createdAt;

          return Boolean(since && Date.parse(since) <= Date.parse(occurred));
        };
        const received = new Map(items.map(event => [event.id, event]));
        const seen = new Set(this.seenNotificationIds);
        const retained = this.pushNotifications.filter(event => {
          // Прочтение в другой вкладке и отзыв доступа убирают уже показанную карточку.
          const current = received.get(event.id);

          return (
            allowed(event) &&
            !current?.readAt &&
            current?.isRecipient !== false &&
            (!accessibleProjectIds ||
              (accessibleProjectIds.includes(event.projectId) &&
                accessibleProjectIds.includes(event.taskProjectId)))
          );
        });
        const additions = initializing
          ? []
          : items.filter(event => {
              return (
                allowed(event) &&
                !seen.has(event.id) &&
                // До начальной границы показываем только явно доставленный поздний commit.
                (event.id > (this.notificationBaseline ?? 0) ||
                  this.requestedNotificationIds.includes(event.id)) &&
                !event.readAt &&
                event.isRecipient !== false
              );
            });

        // Начальная страница задаёт границу: старые события не заполняют экран при входе.
        this.notificationCursor = Math.max(
          this.notificationCursor ?? 0,
          ...items.map(event => event.id)
        );
        if (initializing) this.notificationBaseline = this.notificationCursor;
        this.seenNotificationIds = [
          ...new Set([...seen, ...items.map(event => event.id)])
        ];
        this.requestedNotificationIds = this.requestedNotificationIds.filter(
          id =>
            !received.has(id) &&
            !(
              requestedAtStart.has(id) &&
              (nextCursor === null || id <= (items.at(-1)?.id ?? 0))
            )
        );
        this.pushNotifications = [...additions, ...retained]
          .sort((left, right) => right.id - left.id)
          .slice(0, 20);
        this.hasMoreNotifications =
          this.pendingNotificationCursor !== null ||
          (!initializing && nextCursor !== null);

        if (!initializing && nextCursor !== null && items.length) {
          const cursor = items[items.length - 1].id;
          this.pendingNotificationCursor = Math.min(
            this.pendingNotificationCursor ?? cursor,
            cursor
          );
        }
      } catch {
        // Сетевой сбой не теряет границу новых событий; штатное обновление повторит чтение.
        if (revision === this.revision && afterId !== undefined)
          this.pendingNotificationCursor = Math.min(
            this.pendingNotificationCursor ?? afterId,
            afterId
          );
      } finally {
        if (revision === this.revision) this.notificationRefreshing = false;
      }
    },

    /** Поздний commit более раннего ID не теряется за уже продвинувшимся курсором. */
    invalidateEvent(eventId?: number): void {
      if (
        !eventId ||
        !Number.isSafeInteger(eventId) ||
        eventId < 1 ||
        !this.feedLoaded
      )
        return;
      this.pendingAfterId = Math.min(
        this.pendingAfterId ?? this.newestEventId,
        eventId - 1
      );
    },

    /** Меняет только режим ленты, не личные счётчики и не права пользователя. */
    async setScope(scope: TTaskActivityScope): Promise<void> {
      if (scope === this.scope) return;
      this.scope = scope;
      this.requestId += 1;
      this.feedRequestId += 1;
      this.feedRefreshing = false;
      this.feedLoaded = false;
      this.loadingMore = false;
      this.events = [];
      this.nextCursor = null;
      this.newestEventId = 0;
      this.pendingAfterId = null;
      this.inFlightAfterId = null;
      this.hasMoreNew = false;
      this.error = '';

      await this.refresh();
    },

    /** Обновляет счётчики; историю загружает только пока её панель видна. */
    async refresh(includeFeed = true): Promise<void> {
      // Уже начатая загрузка истории также сверяет счётчики; прочтение не отменяет её.
      if (this.feedRefreshing) {
        this.deferredFeedRefresh ||= includeFeed && this.feedActive;
        return;
      }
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
      const scopeRevision = this.feedRequestId;
      const incremental = this.feedLoaded;
      const afterId = Math.min(
        this.newestEventId,
        this.pendingAfterId ?? this.newestEventId
      );
      if (withFeed) this.pendingAfterId = null;
      this.inFlightAfterId = withFeed && incremental ? afterId : null;
      this.loading = withFeed && !this.feedLoaded;

      const [counts, feed] = await Promise.all([
        api.fetchTaskActivityCounts(),
        withFeed
          ? api.fetchTaskActivity({
              scope: this.scope,
              afterId: incremental ? afterId : undefined
            })
          : Promise.resolve(null)
      ]);
      if (
        revision !== this.revision ||
        scopeRevision !== this.feedRequestId ||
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

      if (withFeed && incremental && (!feed?.ok || !this.feedActive)) {
        this.pendingAfterId = Math.min(
          this.pendingAfterId ?? this.newestEventId,
          afterId
        );
      }

      if (withFeed && this.feedActive && feed) {
        this.error = feed.ok ? '' : 'Не удалось загрузить историю изменений';
        if (feed.ok && feed.data) {
          // При неизменной истории сохраняем и массив, и объекты: никакого мигания renderer.
          const ids = new Set(this.events.map(event => event.id));
          const additions = feed.data.items.filter(event => !ids.has(event.id));
          // Свежая порция после PATCH авторитетна: поздний commit с меньшим ID остаётся новым.
          const accessible = feed.data.accessibleProjectIds;
          const retained = accessible
            ? this.events.filter(
                event =>
                  accessible.includes(event.projectId) &&
                  accessible.includes(event.taskProjectId)
              )
            : this.events;
          if (!incremental) {
            this.events = feed.data.items;
            this.nextCursor = feed.data.nextCursor;
          } else if (
            additions.length ||
            retained.length !== this.events.length
          ) {
            this.events = [...additions, ...retained].sort(
              (left, right) => right.id - left.id
            );
          }
          this.newestEventId = Math.max(
            incremental ? afterId : 0,
            ...feed.data.items.map(event => event.id)
          );
          this.hasMoreNew = incremental && feed.data.nextCursor !== null;
          this.feedLoaded = true;
        }
      }
      this.loading = false;
      this.feedRefreshing = false;
      this.inFlightAfterId = null;
      if (this.deferredFeedRefresh && !this.pendingReads) {
        this.deferredFeedRefresh = false;
        void this.refresh();
      }
    },

    /** Продолжает серверную cursor-страницу без дублей и ответов прошлой сессии. */
    async loadMore(): Promise<void> {
      if (!this.nextCursor || this.loadingMore) return;
      const revision = this.revision;
      const requestId = this.feedRequestId;
      const cursor = this.nextCursor;
      this.loadingMore = true;
      const result = await api.fetchTaskActivity({
        scope: this.scope,
        beforeId: cursor
      });
      if (revision !== this.revision) return;
      if (requestId !== this.feedRequestId || cursor !== this.nextCursor)
        return;
      this.loadingMore = false;
      if (!result.ok || !result.data) {
        this.error = 'Не удалось загрузить историю изменений';
        return;
      }
      const ids = new Set(this.events.map(event => event.id));
      for (const event of result.data.items) {
        const boundary = this.readBoundaries[event.taskId];
        const projectBoundary = this.projectReadBoundaries[event.projectId];
        if (boundary && event.id <= boundary.throughEventId)
          event.readAt = boundary.readAt;
        if (
          projectBoundary &&
          event.id <= projectBoundary.throughEventId &&
          event.isRecipient !== false
        )
          event.readAt = projectBoundary.readAt;
      }
      const accessible = result.data.accessibleProjectIds;
      this.events = [
        ...(accessible
          ? this.events.filter(
              event =>
                accessible.includes(event.projectId) &&
                accessible.includes(event.taskProjectId)
            )
          : this.events),
        ...result.data.items.filter(event => !ids.has(event.id))
      ];
      this.nextCursor = result.data.nextCursor;
    },

    /** Только успешное открытие задачи снимает её счётчик, независимо от способа открытия. */
    async markTaskRead(
      taskId: number,
      throughEventId?: number
    ): Promise<boolean> {
      return this.markActivityRead({ taskId, throughEventId });
    },

    /** Успешный вход в проект снимает только его личные уведомления. */
    async markProjectRead(projectId: number): Promise<boolean> {
      return this.markActivityRead({ projectId });
    },

    /** Все точки просмотра используют один серверный сценарий прочтения. */
    async markActivityRead(target: ITaskActivityReadTarget): Promise<boolean> {
      const { taskId, projectId, throughEventId } = target;
      const revision = this.revision;
      const sessionRevision = useAuthStore()._sessionRevision;
      const readRequestId = ++this.readRequestId;
      const viewed = this.events.filter(
        event =>
          (taskId ? event.taskId === taskId : event.projectId === projectId) &&
          (throughEventId === undefined || event.id <= throughEventId) &&
          event.isRecipient !== false &&
          !event.readAt
      );
      const readAt = new Date().toISOString();
      const removed = projectId
        ? this.counts.projects[projectId] || 0
        : viewed.length;

      this.pendingReads += 1;
      this.deferredFeedRefresh ||= this.feedRefreshing;
      if (this.inFlightAfterId !== null)
        this.pendingAfterId = Math.min(
          this.pendingAfterId ?? this.newestEventId,
          this.inFlightAfterId
        );
      this.feedRefreshing = false;
      this.requestId += 1;
      this.loading = false;

      // Меняем только прочтение существующих записей: renderer и положение прокрутки сохраняются.
      for (const event of viewed) {
        event.readAt = readAt;
        this.pendingReadIds[event.id] = readRequestId;
        if (!projectId)
          this.counts.projects[event.projectId] = Math.max(
            0,
            (this.counts.projects[event.projectId] || 0) - 1
          );
      }
      if (projectId) this.counts.projects[projectId] = 0;
      this.counts.total = Math.max(0, this.counts.total - removed);

      let saved = false;

      try {
        const result = await api.readTaskActivity(target);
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
          const confirmedThrough = Math.max(
            throughEventId ?? 0,
            result.data?.throughEventId ?? 0
          );
          // Всплывающая карточка закрывается только после подтверждения того же PATCH.
          this.pushNotifications = this.pushNotifications.filter(
            event =>
              (taskId
                ? event.taskId !== taskId
                : event.projectId !== projectId) ||
              !confirmedThrough ||
              event.id > confirmedThrough
          );
          const boundary = taskId ? this.readBoundaries[taskId] : undefined;
          if (
            taskId &&
            confirmedThrough &&
            (!boundary || boundary.throughEventId < confirmedThrough)
          ) {
            this.readBoundaries[taskId] = {
              throughEventId: confirmedThrough,
              readAt
            };
          }
          const projectBoundary = projectId
            ? this.projectReadBoundaries[projectId]
            : undefined;
          if (
            projectId &&
            confirmedThrough &&
            (!projectBoundary ||
              projectBoundary.throughEventId < confirmedThrough)
          ) {
            this.projectReadBoundaries[projectId] = {
              throughEventId: confirmedThrough,
              readAt
            };
          }
          for (const event of this.events) {
            if (
              event.isRecipient === false ||
              (taskId
                ? event.taskId !== taskId
                : event.projectId !== projectId) ||
              (confirmedThrough
                ? event.id > confirmedThrough
                : !viewed.some(item => item.id === event.id))
            )
              continue;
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
              if (!projectId)
                this.counts.projects[event.projectId] =
                  (this.counts.projects[event.projectId] || 0) + 1;
              if (!projectId) this.counts.total += 1;
            }
          }

          this.pendingReads -= 1;
          if (!this.pendingReads) {
            const includeFeed = this.deferredFeedRefresh;
            this.deferredFeedRefresh = false;
            // Сервер также учитывает более старые события этой задачи, ещё не загруженные в ленту.
            await this.refresh(includeFeed);
            if (this.notificationCursor !== null)
              void this.refreshNotifications();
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
