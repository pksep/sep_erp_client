import { computed, onScopeDispose, ref } from 'vue';
import { defineStore } from 'pinia';
import useNotificationApi from '@/api/notification-api';
import type { INotification } from '@/types/notification';
import { io, Socket } from 'socket.io-client';
import { telemetryError } from '@/telemetry/otel-logs';
import { useAuthStore } from './auth';
import { IS_NOTIFICATION_SERVICE_ENABLED } from '@/utils/notification-service';
import { playNotificationSound } from '@/utils/notification-sound';
import type { INotificationUnreadRefresh } from './interface/notification-unread-refresh';

const api = useNotificationApi();
const bc = new BroadcastChannel('notifications-channel');
const PAGE_SIZE = 20;
const NOTIFICATION_LIMIT = 50;
const MAX_PUSH_NOTIFICATION_POOL_SIZE = PAGE_SIZE;
const SYSTEM_PUSH_NOTIFICATION_LIMIT = 3;
const UNREAD_NOTIFICATIONS_BUFFER_SIZE = 5;

/**
 * Сортирует уведомления по времени создания от новых к старым.
 */
const sortNotificationsByCreatedAt = (
  items: INotification[]
): INotification[] => {
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

/**
 * Сортирует уведомления так, чтобы непрочитанные были сверху.
 */
const sortNotifications = (items: INotification[]): INotification[] => {
  return [...items].sort((a, b) => {
    if (a.isRead !== b.isRead) {
      return a.isRead ? 1 : -1;
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
};

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref<INotification[]>([]);
  const unreadCount = ref(0);
  const isLoading = ref(false);
  const isMarkingAllRead = ref(false);
  const markAllReadError = ref('');
  const hasMore = ref(true);
  const paginationRevision = ref(0);
  const pushNotificationPool = ref<INotification[]>([]);
  const pushNotificationsKey = ref(0);

  let socket: Socket | null = null;
  let notificationQueue: INotification[] = [];
  let queueTimer: ReturnType<typeof setTimeout> | null = null;
  let lastUnreadRequestId = 0;
  let unreadRefresh: INotificationUnreadRefresh | null = null;
  let lastReadAllBefore = Number.NEGATIVE_INFINITY;
  let nextLoadMoreOffset: number | null = null;
  let broadcastTimer: ReturnType<typeof setTimeout> | null = null;

  const allSortedNotifications = computed(() =>
    sortNotifications(notifications.value)
  );

  const unreadNotifications = computed(() =>
    notifications.value
      .filter(notification => !notification.isRead)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  );

  const readNotifications = computed(() =>
    notifications.value
      .filter(notification => notification.isRead)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  );

  const getNotifications = computed(() => notifications.value);
  const getUnreadCount = computed(() => unreadCount.value);

  const getLatestNonSystemPushNotification = (): INotification | null => {
    const latestNonSystemNotification = sortNotificationsByCreatedAt(
      pushNotificationPool.value.filter(notification => !notification.isSystem)
    )[0];

    if (!latestNonSystemNotification || latestNonSystemNotification.isRead) {
      return null;
    }

    return latestNonSystemNotification;
  };

  const getPushNotifications = computed(() => {
    const unreadSystemNotifications = sortNotificationsByCreatedAt(
      pushNotificationPool.value.filter(notification => notification.isSystem)
    ).slice(0, SYSTEM_PUSH_NOTIFICATION_LIMIT);
    const latestNonSystemNotification = getLatestNonSystemPushNotification();

    if (!latestNonSystemNotification) {
      return unreadSystemNotifications;
    }

    return [latestNonSystemNotification, ...unreadSystemNotifications];
  });
  const getPushNotificationsKey = computed(() => pushNotificationsKey.value);

  /**
   * Нормализует пул popup-уведомлений и сохраняет его в реактивном состоянии
   */
  const setPushNotificationPool = (notificationPool: INotification[]): void => {
    const uniqueNotifications = Array.from(
      new Map(
        notificationPool.map(notification => [notification.uuid, notification])
      ).values()
    );
    const unreadSystemNotifications = sortNotificationsByCreatedAt(
      uniqueNotifications.filter(
        notification => notification.isSystem && !notification.isRead
      )
    );
    const latestNonSystemNotification = sortNotificationsByCreatedAt(
      uniqueNotifications.filter(notification => !notification.isSystem)
    )[0];

    pushNotificationPool.value = [
      ...(latestNonSystemNotification ? [latestNonSystemNotification] : []),
      ...unreadSystemNotifications
    ].slice(0, MAX_PUSH_NOTIFICATION_POOL_SIZE);
  };

  /**
   * Синхронизирует popup-пул после загрузки страницы и скрывает несистемный popup,
   * если на стороне backend уже есть более новое прочитанное несистемное уведомление.
   */
  const syncPushNotificationPool = async (
    notificationPool: INotification[]
  ): Promise<void> => {
    setPushNotificationPool(notificationPool);

    const latestUnreadNonSystemNotification = sortNotificationsByCreatedAt(
      notificationPool.filter(
        notification => !notification.isSystem && !notification.isRead
      )
    )[0];

    if (!latestUnreadNonSystemNotification) {
      return;
    }

    const totalUnreadCount =
      unreadCount.value > 0 ? unreadCount.value : await loadUnreadCount();

    if (totalUnreadCount <= 0) {
      return;
    }

    try {
      const readBoundaryBatch = await api.fetchNotifications(
        totalUnreadCount,
        PAGE_SIZE
      );
      const enrichedReadBoundaryBatch =
        await api.enrichNotifications(readBoundaryBatch);
      const latestReadNonSystemNotification = sortNotificationsByCreatedAt(
        enrichedReadBoundaryBatch.filter(
          notification => !notification.isSystem && notification.isRead
        )
      )[0];

      if (!latestReadNonSystemNotification) {
        return;
      }

      if (
        new Date(latestReadNonSystemNotification.createdAt).getTime() >
        new Date(latestUnreadNonSystemNotification.createdAt).getTime()
      ) {
        pushNotificationPool.value = pushNotificationPool.value.filter(
          notification => notification.isSystem
        );
        pushNotificationsKey.value += 1;
      }
    } catch (error) {
      console.error('Ошибка синхронизации popup-пула:', error);
    }
  };

  /**
   * Удаляет уведомление из popup-пула и обновляет ключ перерисовки.
   */
  const removePushNotificationFromPool = (notificationUuid: string): void => {
    const nextPushNotificationPool = pushNotificationPool.value.filter(
      notification => notification.uuid !== notificationUuid
    );

    if (nextPushNotificationPool.length === pushNotificationPool.value.length) {
      return;
    }

    setPushNotificationPool(nextPushNotificationPool);
    pushNotificationsKey.value += 1;
  };

  /**
   * Локально помечает уведомление как прочитанное без перезагрузки списка.
   */
  const applyReadStateLocally = (notificationUuid: string): boolean => {
    const targetNotification = notifications.value.find(
      notification => notification.uuid === notificationUuid
    );
    const targetPushNotification = pushNotificationPool.value.find(
      notification => notification.uuid === notificationUuid
    );
    const wasUnread = Boolean(targetNotification && !targetNotification.isRead);

    if (targetNotification) {
      targetNotification.isRead = true;
    }

    if (targetPushNotification?.isSystem) {
      removePushNotificationFromPool(notificationUuid);
    } else if (targetPushNotification) {
      targetPushNotification.isRead = true;
      pushNotificationsKey.value += 1;
    }

    return wasUnread;
  };

  /**
   * Добавляет новые websocket-уведомления в пул popup-уведомлений
   */
  const mergePushNotificationPool = (
    incomingNotifications: INotification[]
  ): void => {
    const unreadIncomingNotifications = incomingNotifications.filter(
      notification => !notification.isRead
    );

    if (!unreadIncomingNotifications.length) {
      return;
    }

    setPushNotificationPool([
      ...pushNotificationPool.value,
      ...unreadIncomingNotifications
    ]);

    pushNotificationsKey.value += 1;
  };

  /**
   * Полностью очищает пул popup-уведомлений.
   */
  const clearPushNotifications = (): void => {
    setPushNotificationPool([]);
  };

  /** Применяет серверную границу чтения к запоздавшим страницам и событиям. */
  const normalizeBulkReadState = (items: INotification[]): INotification[] => {
    // Новые уведомления после границы остаются непрочитанными.
    for (const item of items) {
      if (new Date(item.createdAt).getTime() <= lastReadAllBefore) {
        item.isRead = true;
      }
    }

    return items;
  };

  /** Обновляет список, popup и счётчик после подтверждения массового чтения. */
  const applyAllReadLocally = (readBefore: string): void => {
    // Старый ответ счётчика или другой вкладки не должен отменить массовое чтение.
    lastReadAllBefore = Math.max(
      lastReadAllBefore,
      new Date(readBefore).getTime()
    );
    lastUnreadRequestId += 1;
    cancelUnreadRefresh();
    if (broadcastTimer) clearTimeout(broadcastTimer);
    // После смены сортировки следующая прокрутка начинает серверный список заново.
    nextLoadMoreOffset = 0;
    hasMore.value = true;
    normalizeBulkReadState(notifications.value);
    normalizeBulkReadState(notificationQueue);
    setPushNotificationPool(normalizeBulkReadState(pushNotificationPool.value));
    pushNotificationsKey.value += 1;

    const remainingUnread = new Set(
      [
        ...notifications.value,
        ...pushNotificationPool.value,
        ...notificationQueue
      ]
        .filter(notification => !notification.isRead)
        .map(notification => notification.uuid)
    );

    setUnreadCount(remainingUnread.size);
  };

  /** Читает все уведомления одним запросом, без перебора страниц и UUID. */
  const markAllRead = async (): Promise<void> => {
    // Повторный клик не создаёт параллельную запись.
    if (isMarkingAllRead.value || !IS_NOTIFICATION_SERVICE_ENABLED) return;

    isMarkingAllRead.value = true;
    markAllReadError.value = '';
    lastUnreadRequestId += 1;
    cancelUnreadRefresh();

    try {
      const result = await api.markAllAsRead();

      if (!result.success || !result.readBefore) {
        throw new Error('Массовое чтение не подтверждено сервером');
      }

      applyAllReadLocally(result.readBefore);
      bc.postMessage({ type: 'MARK_ALL_READ', readBefore: result.readBefore });
    } catch (error) {
      // При ошибке сохраняем прежние отметки и предлагаем повторить запрос.
      markAllReadError.value =
        'Не удалось прочитать все уведомления. Попробуйте ещё раз.';
      console.error('Ошибка массового чтения уведомлений:', error);
    } finally {
      isMarkingAllRead.value = false;
    }
  };

  /** Применяет сообщения синхронизации из другой вкладки. */
  const handleCrossTabMessage = (event: MessageEvent): void => {
    if (!event.data) return;

    if (event.data.type === 'UNREAD_UPDATED') {
      setUnreadCount(event.data.count);
    }

    if (event.data.type === 'SYNC_UNREAD') {
      void loadUnreadCount(true);
    }

    if (event.data.type === 'MARK_READ') {
      applyReadStateLocally(event.data.notificationUuid);
    }

    if (event.data.type === 'MARK_ALL_READ') {
      applyAllReadLocally(event.data.readBefore);
    }

    if (event.data.type === 'SYNC_NOTIFICATIONS') {
      void loadNotifications();
    }
  };

  /** Обновляет бейдж при возвращении во вкладку. */
  const refreshUnreadWhenVisible = (): void => {
    if (document.visibilityState === 'visible') {
      void loadUnreadCount(true);
    }
  };

  /** Подключает синхронизацию один раз на экземпляр хранилища. */
  const initCrossTabSync = (): void => {
    bc.onmessage = handleCrossTabMessage;
    window.addEventListener('visibilitychange', refreshUnreadWhenVisible);
  };

  onScopeDispose(() => {
    window.removeEventListener('visibilitychange', refreshUnreadWhenVisible);
    if (bc.onmessage === handleCrossTabMessage) bc.onmessage = null;
  });

  const setUnreadCount = (count: number): void => {
    unreadCount.value = count;
  };

  const syncUnreadCount = (count: number): void => {
    setUnreadCount(count);
    broadcastUnread(count);
  };

  const broadcastUnread = (count: number): void => {
    if (broadcastTimer) {
      clearTimeout(broadcastTimer);
    }

    broadcastTimer = setTimeout(() => {
      bc.postMessage({
        type: 'UNREAD_UPDATED',
        count
      });
    }, 50);
  };

  const resetPagination = (): void => {
    hasMore.value = true;
    nextLoadMoreOffset = null;
    notifications.value = [];
  };

  const loadMore = async (): Promise<void> => {
    if (isLoading.value || isMarkingAllRead.value) return;

    isLoading.value = true;

    try {
      const offset = nextLoadMoreOffset ?? notifications.value.length;
      const readAllBeforeRequest = lastReadAllBefore;
      const batch = await api.fetchNotifications(offset);
      const enriched = normalizeBulkReadState(
        await api.enrichNotifications(batch)
      );

      const loadedUuids = new Set(notifications.value.map(item => item.uuid));
      notifications.value.push(
        ...sortNotifications(enriched).filter(
          item => !loadedUuids.has(item.uuid)
        )
      );
      // Сохраняем прежнюю пагинацию до первого массового чтения.
      if (
        nextLoadMoreOffset !== null &&
        readAllBeforeRequest === lastReadAllBefore
      ) {
        nextLoadMoreOffset = offset + batch.length;
        // Даже страница из одних дубликатов должна перевзвести наблюдатель прокрутки.
        paginationRevision.value += 1;
      }
      hasMore.value = batch.length >= PAGE_SIZE;
    } catch (err) {
      console.error('Ошибка loadMore:', err);
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Загрузить список уведомлений с учетом пагинации.
   */
  const loadNotifications = async (offset = 0): Promise<void> => {
    // При выключенном сервисе очищаем локальное состояние и не выполняем запросы
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      notifications.value = [];
      hasMore.value = false;
      unreadCount.value = 0;
      return;
    }

    isLoading.value = true;

    try {
      if (offset === 0) {
        resetPagination();
      }

      const batch = await api.fetchNotifications(offset);
      const enriched = normalizeBulkReadState(
        await api.enrichNotifications(batch)
      );
      notifications.value = sortNotifications(enriched);
      await syncPushNotificationPool(enriched);
      hasMore.value = batch.length >= PAGE_SIZE;
    } catch (error) {
      console.error('Ошибка загрузки уведомлений:', error);
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Тихо обновляет верхнюю страницу уведомлений без общего loader в модалке.
   */
  const refreshTopNotificationsSilently = async (): Promise<void> => {
    try {
      const batch = await api.fetchNotifications(0);
      const enriched = normalizeBulkReadState(
        await api.enrichNotifications(batch)
      );
      const existingNotifications = notifications.value.filter(
        notification =>
          !enriched.some(
            freshNotification => freshNotification.uuid === notification.uuid
          )
      );

      notifications.value = sortNotifications([
        ...enriched,
        ...existingNotifications
      ]).slice(0, Math.max(notifications.value.length, PAGE_SIZE));

      await syncPushNotificationPool(enriched);
      hasMore.value = batch.length >= PAGE_SIZE;
    } catch (error) {
      console.error('Ошибка тихого обновления уведомлений:', error);
    }
  };

  const enqueueNotification = (notification: INotification): void => {
    notificationQueue.push(notification);

    if (!queueTimer) {
      queueTimer = setTimeout(() => {
        void flushQueue();
      }, 100);
    }
  };

  const flushQueue = async (): Promise<void> => {
    const batch = [...notificationQueue];
    notificationQueue = [];
    queueTimer = null;

    try {
      const enrichedNotifications = normalizeBulkReadState(
        await api.enrichNotifications(batch)
      );

      enrichedNotifications.forEach(item => {
        notifications.value.unshift(item);
      });

      // Обновляем пул popup только после обонащения уведомления
      mergePushNotificationPool(enrichedNotifications);

      if (notifications.value.length > NOTIFICATION_LIMIT) {
        notifications.value.length = NOTIFICATION_LIMIT;
      }

      const count = await loadUnreadCount();
      setUnreadCount(count);
      broadcastUnread(count);
    } catch (error) {
      console.error('Batch enrichment failed', error);
      normalizeBulkReadState(batch).forEach(notification =>
        notifications.value.unshift(notification)
      );
    }
  };

  /** Отменяет чтение, которое уже не может обновлять текущий счётчик. */
  const cancelUnreadRefresh = (): void => {
    const previous = unreadRefresh;
    unreadRefresh = null;
    previous?.controller.abort();
  };

  /** Читает бейдж; явная синхронизация сразу заменяет устаревший запрос. */
  const loadUnreadCount = async (restart = false): Promise<number> => {
    // Массовый ответ сам обновит счётчик без дополнительного HTTP-запроса.
    if (isMarkingAllRead.value) return unreadCount.value;

    // Если сервис уведомлений выключен, сразу сбрасываем счетчик.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      unreadCount.value = 0;
      return 0;
    }

    const sessionRevision = useAuthStore()._sessionRevision;
    // Новое событие отменяет применение более раннего снимка счётчика.
    lastUnreadRequestId += 1;
    if (
      unreadRefresh &&
      !restart &&
      unreadRefresh.sessionRevision === sessionRevision &&
      unreadRefresh.promise
    ) {
      unreadRefresh.pending = true;
      return unreadRefresh.promise;
    }

    // Явная синхронизация не ждёт старого ответа; прежняя сессия также отменяется.
    cancelUnreadRefresh();
    const refresh: INotificationUnreadRefresh = {
      sessionRevision,
      pending: true,
      promise: null,
      controller: new AbortController()
    };
    unreadRefresh = refresh;
    refresh.promise = (async (): Promise<number> => {
      try {
        while (refresh.pending) {
          refresh.pending = false;
          // Старый аккаунт и массовое прочтение не запускают отложенный GET.
          if (
            unreadRefresh !== refresh ||
            sessionRevision !== useAuthStore()._sessionRevision ||
            isMarkingAllRead.value
          )
            break;

          const requestId = lastUnreadRequestId;
          try {
            const result = await api.fetchUnreadCount(
              refresh.controller.signal
            );
            if (
              requestId === lastUnreadRequestId &&
              unreadRefresh === refresh &&
              sessionRevision === useAuthStore()._sessionRevision
            )
              unreadCount.value = result.count;
          } catch (error) {
            // Сбой сохраняет последнее значение; новая потребность всё ещё обрабатывается.
            if (!refresh.controller.signal.aborted)
              console.error('Ошибка загрузки счётчика непрочитанных:', error);
          }
        }

        return unreadCount.value;
      } finally {
        // Ответ прежней сессии не должен освободить запрос новой.
        if (unreadRefresh === refresh) unreadRefresh = null;
      }
    })();

    return refresh.promise;
  };

  /**
   * Отметить одно уведомление как прочитанное.
   */
  const markRead = async (notificationUuid: string): Promise<void> => {
    if (isMarkingAllRead.value) return;

    const targetNotification = notifications.value.find(
      notification => notification.uuid === notificationUuid
    );

    if (targetNotification?.isRead) {
      return;
    }

    const previousUnreadCount = unreadCount.value;
    const previousReadAllBefore = lastReadAllBefore;
    const previousNotificationIsRead = targetNotification?.isRead ?? null;
    const previousPushNotificationPool = pushNotificationPool.value.map(
      notification => ({ ...notification })
    );

    const wasUnread = applyReadStateLocally(notificationUuid);

    if (wasUnread) {
      setUnreadCount(Math.max(0, previousUnreadCount - 1));
    }

    try {
      await api.markAsRead(notificationUuid);

      if (wasUnread) {
        broadcastUnread(unreadCount.value);
      }

      if (
        unreadNotifications.value.length === UNREAD_NOTIFICATIONS_BUFFER_SIZE &&
        unreadCount.value > unreadNotifications.value.length
      ) {
        await refreshTopNotificationsSilently();
      }

      bc.postMessage({
        type: 'MARK_READ',
        notificationUuid
      });
    } catch (error) {
      if (targetNotification && previousNotificationIsRead !== null) {
        targetNotification.isRead = previousNotificationIsRead;
        normalizeBulkReadState([targetNotification]);
      }

      setPushNotificationPool(
        normalizeBulkReadState(previousPushNotificationPool)
      );

      if (wasUnread && previousReadAllBefore === lastReadAllBefore) {
        setUnreadCount(previousUnreadCount);
      }

      pushNotificationsKey.value += 1;
      console.error('Ошибка отметки уведомления:', error);
    }
  };

  /**
   * Настройка WebSocket соединения для получения уведомлений в реальном времени.
   */
  const setupWebSockets = (): void => {
    // Проверяем в самой точке подключения, независимо от вызывающего компонента.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      cleanupWebSockets();
      return;
    }

    const authStore = useAuthStore();
    const token = authStore.getAuth?.token;

    if (!token) {
      console.warn('WebSocket: токен отсутствует, соединение невозможно');
      cleanupWebSockets();
      return;
    }

    // Если сокет уже есть, не пересоздаем его без необходимости
    // В будущем можно добавить проверку соответствия токена,
    // но для простоты принудительно пересоздаем при вызове из вотчера
    cleanupWebSockets();

    const url = import.meta.env.VITE_NOTIFICATION_SERVICE_URL;

    socket = io(url, {
      path: '/api/ws/notifications',
      auth: {
        token: `Bearer ${token}`
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5
    });

    socket.on('connect', () => {
      void loadUnreadCount();
    });

    socket.on('notification', async (notification: INotification) => {
      normalizeBulkReadState([notification]);

      if (!notification.isRead) {
        syncUnreadCount(unreadCount.value + 1);
        void playNotificationSound(notification.uuid);
      }

      enqueueNotification(notification);

      const count = await loadUnreadCount();
      syncUnreadCount(count);
    });

    socket.on('connect_error', error => {
      // Передаём только тип ошибки и имя сервиса.
      telemetryError('websocket.connect_error', error, {
        'socket.service': 'notifications'
      });

      console.error('WebSocket: ошибка подключения:', error.message);
    });
  };

  /**
   * Закрытие WebSocket соединения.
   */
  const cleanupWebSockets = (): void => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  };

  return {
    notifications,
    unreadCount,
    isLoading,
    isMarkingAllRead,
    markAllReadError,
    hasMore,
    paginationRevision,
    allSortedNotifications,
    unreadNotifications,
    readNotifications,
    getNotifications,
    getUnreadCount,
    getPushNotifications,
    getPushNotificationsKey,
    initCrossTabSync,
    setUnreadCount,
    syncUnreadCount,
    broadcastUnread,
    resetPagination,
    loadMore,
    loadNotifications,
    refreshTopNotificationsSilently,
    enqueueNotification,
    flushQueue,
    loadUnreadCount,
    markRead,
    markAllRead,
    setupWebSockets,
    cleanupWebSockets,
    clearPushNotifications
  };
});
