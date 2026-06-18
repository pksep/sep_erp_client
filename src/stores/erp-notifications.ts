import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import useNotificationApi from '@/api/notification-api';
import type { INotification } from '@/types/notification';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from './auth';
import { v4 as uuidv4 } from 'uuid';
import { IS_NOTIFICATION_SERVICE_ENABLED } from '@/utils/notification-service';
import { playNotificationSound } from '@/utils/notification-sound';

const api = useNotificationApi();
const bc = new BroadcastChannel('notifications-channel');
const TAB_ID = uuidv4();
const PAGE_SIZE = 20;
const NOTIFICATION_LIMIT = 50;
const PUSH_NOTIFICATION_POOL_STORAGE_KEY = 'erp-push-notification-pool';
const PUSH_NOTIFICATION_NON_SYSTEM_CUTOFF_STORAGE_KEY =
  'erp-push-notification-non-system-cutoff';

interface IReadNotificationSyncPayload {
  notificationUuid: string;
  shouldHideAllNonSystemPushNotifications: boolean;
  cutoffIsoString: string | null;
}

/**
 * Читает пул popup-уведомлений из localStorage.
 */
const getStoredPushNotificationPool = (): INotification[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  const rawNotificationPool = window.localStorage.getItem(
    PUSH_NOTIFICATION_POOL_STORAGE_KEY
  );

  if (!rawNotificationPool) {
    return [];
  }

  try {
    const notificationPool = JSON.parse(rawNotificationPool);

    if (!Array.isArray(notificationPool)) {
      window.localStorage.removeItem(PUSH_NOTIFICATION_POOL_STORAGE_KEY);
      return [];
    }

    return notificationPool as INotification[];
  } catch (error) {
    console.error(
      'Ошибка чтения пула popup-уведомлений из localStorage:',
      error
    );
    window.localStorage.removeItem(PUSH_NOTIFICATION_POOL_STORAGE_KEY);

    return [];
  }
};

/**
 * Сохраняет пул popup-уведомлений в localStorage.
 *
 * @param notifications Актуальный пул popup-уведомлений.
 */
const persistPushNotificationPool = (notifications: INotification[]): void => {
  if (typeof window === 'undefined') {
    return;
  }

  if (!notifications.length) {
    window.localStorage.removeItem(PUSH_NOTIFICATION_POOL_STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(
    PUSH_NOTIFICATION_POOL_STORAGE_KEY,
    JSON.stringify(notifications)
  );
};

/**
 * Читает границу показа несистемных popup-уведомлений из localStorage.
 */
const getStoredNonSystemPushNotificationCutoff = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const cutoff = window.localStorage.getItem(
    PUSH_NOTIFICATION_NON_SYSTEM_CUTOFF_STORAGE_KEY
  );

  if (!cutoff) {
    return null;
  }

  return Number.isNaN(new Date(cutoff).getTime()) ? null : cutoff;
};

/**
 * Сохраняет границу, после которой разрешено показывать несистемные popup-уведомления.
 *
 * @param cutoffIsoString ISO-дата последнего прочитанного нового несистемного уведомления.
 */
const persistNonSystemPushNotificationCutoff = (
  cutoffIsoString: string | null
): void => {
  if (typeof window === 'undefined') {
    return;
  }

  if (!cutoffIsoString) {
    window.localStorage.removeItem(
      PUSH_NOTIFICATION_NON_SYSTEM_CUTOFF_STORAGE_KEY
    );
    return;
  }

  window.localStorage.setItem(
    PUSH_NOTIFICATION_NON_SYSTEM_CUTOFF_STORAGE_KEY,
    cutoffIsoString
  );
};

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
  const hasMore = ref(true);
  const pushNotificationPool = ref<INotification[]>(
    getStoredPushNotificationPool()
  );
  const nonSystemPushNotificationCutoff = ref<string | null>(
    getStoredNonSystemPushNotificationCutoff()
  );
  const pushNotificationsKey = ref(0);

  let socket: Socket | null = null;
  let notificationQueue: INotification[] = [];
  let queueTimer: ReturnType<typeof setTimeout> | null = null;
  let lastUnreadRequestId = 0;
  let broadcastTimer: ReturnType<typeof setTimeout> | null = null;
  let syncNotificationsAfterRead: Promise<void> | null = null;
  let repeatSyncAfterRead = false;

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
  const getPushNotifications = computed(() => {
    const unreadSystemNotifications = sortNotificationsByCreatedAt(
      pushNotificationPool.value.filter(notification => notification.isSystem)
    );
    const latestUnreadNonSystemNotification =
      sortNotificationsByCreatedAt(
        pushNotificationPool.value.filter(notification => {
          if (notification.isSystem) {
            return false;
          }

          if (!nonSystemPushNotificationCutoff.value) {
            return true;
          }

          // Старые несистемные уведомления не должны возвращаться после чтения более нового несистемного уведомления.
          return (
            new Date(notification.createdAt).getTime() >
            new Date(nonSystemPushNotificationCutoff.value).getTime()
          );
        })
      )[0] ?? null;

    if (!latestUnreadNonSystemNotification) {
      return unreadSystemNotifications;
    }

    return [latestUnreadNonSystemNotification, ...unreadSystemNotifications];
  });
  const getPushNotificationsKey = computed(() => pushNotificationsKey.value);

  /**
   * Помечает уведомление прочитанным только в локальном реактивном списке.
   */
  const markNotificationAsReadLocally = (notificationUuid: string): void => {
    // Обновляем только уже загруженную коллекцию, чтобы не делать лишний запрос.
    const item = notifications.value.find(
      notification => notification.uuid === notificationUuid
    );

    if (!item) {
      return;
    }

    item.isRead = true;
  };

  /**
   * Нормализует пул popup-уведомлений и сохраняет его в реактивном состоянии
   */
  const setPushNotificationPool = (notificationPool: INotification[]): void => {
    const normalizedNotificationPool = sortNotificationsByCreatedAt(
      Array.from(
        new Map(
          notificationPool
            .filter(notification => !notification.isRead)
            .map(notification => [notification.uuid, notification])
        ).values()
      )
    );

    // Храним весь пул непрочитанных уведомлений, чтобы отдельно управлять отображением системных и несистемных popup-уведомлений.
    pushNotificationPool.value = normalizedNotificationPool;
    persistPushNotificationPool(normalizedNotificationPool);
  };

  /**
   * Достраивает пересобранный popup-пул данными из локального snapshot, если backend вернул меньше unread-элементов, чем обещал unread-count.
   */
  const resolvePushNotificationPoolAfterRebuild = (
    rebuiltNotifications: INotification[],
    unreadNotificationsCount: number
  ): INotification[] => {
    const resolvedNotifications = [...rebuiltNotifications];
    const resolvedNotificationUuids = new Set(
      rebuiltNotifications.map(notification => notification.uuid)
    );

    // Если серверная пересборка вернула не весь набор unread, временно достраиваем пул сохраненным snapshot из localStorage.
    for (const notification of pushNotificationPool.value) {
      if (resolvedNotifications.length >= unreadNotificationsCount) {
        break;
      }

      if (resolvedNotificationUuids.has(notification.uuid)) {
        continue;
      }

      resolvedNotifications.push(notification);
      resolvedNotificationUuids.add(notification.uuid);
    }

    return sortNotificationsByCreatedAt(resolvedNotifications);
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
   * Удаляет уведомление из пула popup-уведомлений
   */
  const removePushNotification = (notificationUuid: string): void => {
    setPushNotificationPool(
      pushNotificationPool.value.filter(
        notification => notification.uuid !== notificationUuid
      )
    );
  };

  /**
   * Возвращает самое новое непрочитанное несистемное popup-уведомление
   */
  const getLatestUnreadNonSystemPushNotification = (): INotification | null => {
    return (
      sortNotificationsByCreatedAt(
        pushNotificationPool.value.filter(
          notification => !notification.isSystem
        )
      )[0] ?? null
    );
  };

  /**
   * Обновляет границу отображения несистемных popup-уведомлений
   */
  const setNonSystemPushNotificationCutoff = (
    cutoffIsoString: string | null
  ): void => {
    nonSystemPushNotificationCutoff.value = cutoffIsoString;
    persistNonSystemPushNotificationCutoff(cutoffIsoString);
  };

  /**
   * Удаляет все несистемные уведомления из popup-пула.
   */
  const removeNonSystemPushNotifications = (): void => {
    setPushNotificationPool(
      pushNotificationPool.value.filter(notification => notification.isSystem)
    );
  };

  /**
   * Полностью очищает пул popup-уведомлений.
   */
  const clearPushNotifications = (): void => {
    setPushNotificationPool([]);
    setNonSystemPushNotificationCutoff(null);
  };

  let rebuildPushNotificationPoolPromise: Promise<void> | null = null;

  /**
   * Полностью пересобирает popup-пул после перезагрузки страницы.
   * Источником истины выступает notification-service, который уже применяет актуальные настройки роли.
   */
  const rebuildPushNotificationPool = async (): Promise<void> => {
    if (rebuildPushNotificationPoolPromise) {
      return rebuildPushNotificationPoolPromise;
    }

    rebuildPushNotificationPoolPromise = (async () => {
      // Для пересборки пула нужен фактический ответ сервера без влияния race-защиты из loadUnreadCount, иначе параллельный запрос может вернуть 0 и преждевременно очистить push после F5 или открытия дубликата вкладки.
      const unreadCountResult = await api.fetchUnreadCount();
      const unreadNotificationsCount = unreadCountResult.count;

      if (
        unreadCount.value === 0 ||
        unreadNotificationsCount > unreadCount.value
      ) {
        setUnreadCount(unreadNotificationsCount);
      }

      if (!unreadNotificationsCount) {
        // Если непрочитанных уведомлений больше нет, очищаем сохраненный snapshot.
        setPushNotificationPool([]);
        return;
      }

      const unreadNotifications: INotification[] = [];
      let offset = 0;
      let shouldContinue = true;

      while (
        shouldContinue &&
        unreadNotifications.length < unreadNotificationsCount
      ) {
        const batch = await api.fetchNotifications(offset);

        if (!batch.length) {
          break;
        }

        const enrichedBatch = await api.enrichNotifications(batch);
        const unreadBatch = enrichedBatch.filter(notification => {
          return !notification.isRead;
        });

        unreadNotifications.push(...unreadBatch);

        // Не останавливаем поиск на первом read-элементе
        shouldContinue =
          batch.length >= PAGE_SIZE &&
          unreadNotifications.length < unreadNotificationsCount;
        offset += batch.length;
      }

      const resolvedNotifications = resolvePushNotificationPoolAfterRebuild(
        unreadNotifications,
        unreadNotificationsCount
      );

      setPushNotificationPool(resolvedNotifications);
    })()
      .catch(error => {
        console.error('Ошибка пересборки пула popup-уведомлений:', error);
        throw error;
      })
      .finally(() => {
        rebuildPushNotificationPoolPromise = null;
      });

    return rebuildPushNotificationPoolPromise;
  };

  /**
   * Синхронизирует локальное состояние после чтения уведомления в другой вкладке.
   */
  const applyReadNotificationSync = (
    payload: IReadNotificationSyncPayload
  ): void => {
    // Сначала обновляем список уведомлений, если он уже был загружен в текущей вкладке.
    markNotificationAsReadLocally(payload.notificationUuid);

    if (payload.shouldHideAllNonSystemPushNotifications) {
      // При чтении самого нового несистемного popup скрываем все несистемные popup во всех вкладках.
      setNonSystemPushNotificationCutoff(payload.cutoffIsoString);
      removeNonSystemPushNotifications();
      syncLoadedNotificationsAfterRead();
      return;
    }

    // Для обычного случая достаточно убрать только конкретное popup-уведомление.
    removePushNotification(payload.notificationUuid);
    syncLoadedNotificationsAfterRead();
  };

  /**
   * Рассылает событие чтения уведомления в другие вкладки браузера.
   *
   * @param payload Данные, необходимые для синхронного удаления popup-уведомления.
   */
  const broadcastReadNotification = (
    payload: IReadNotificationSyncPayload
  ): void => {
    bc.postMessage({
      type: 'NOTIFICATION_READ',
      from: TAB_ID,
      ...payload
    });
  };

  /**
   * Настройка синхронизации непрочитанных уведомлений между вкладками.
   */
  const initCrossTabSync = (): void => {
    bc.onmessage = event => {
      if (!event.data) return;

      if (event.data.from === TAB_ID) return;

      if (event.data.type === 'UNREAD_UPDATED') {
        setUnreadCount(event.data.count);
      }

      if (event.data.type === 'SYNC_UNREAD') {
        void loadUnreadCount();
      }

      if (event.data.type === 'SYNC_NOTIFICATIONS') {
        void loadNotifications();
      }

      if (event.data.type === 'NOTIFICATION_READ') {
        applyReadNotificationSync({
          notificationUuid: event.data.notificationUuid,
          shouldHideAllNonSystemPushNotifications:
            event.data.shouldHideAllNonSystemPushNotifications,
          cutoffIsoString: event.data.cutoffIsoString
        });
      }
    };

    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void loadUnreadCount();
      }
    });
  };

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
        count,
        from: TAB_ID
      });
    }, 50);
  };

  const resetPagination = (): void => {
    hasMore.value = true;
    notifications.value = [];
  };

  const loadMore = async (): Promise<void> => {
    if (isLoading.value) return;

    isLoading.value = true;

    try {
      const offset = notifications.value.length;
      const batch = await api.fetchNotifications(offset);
      const enriched = await api.enrichNotifications(batch);

      notifications.value.push(...sortNotifications(enriched));
      hasMore.value = batch.length >= PAGE_SIZE;
    } catch (err) {
      console.error('Ошибка loadMore:', err);
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Загружает с сервера текущее окно уведомлений до указанного размера
   */
  const fetchNotificationWindow = async (
    targetLength: number
  ): Promise<{
    items: INotification[];
    hasNextPage: boolean;
  }> => {
    const notificationWindow: INotification[] = [];
    let offset = 0;
    let hasNextPage = true;

    while (hasNextPage && notificationWindow.length < targetLength) {
      const batch = await api.fetchNotifications(offset);

      if (!batch.length) {
        hasNextPage = false;
        break;
      }

      const enrichedBatch = await api.enrichNotifications(batch);
      notificationWindow.push(...enrichedBatch);
      hasNextPage = batch.length >= PAGE_SIZE;
      offset += batch.length;
    }

    return {
      items: sortNotifications(notificationWindow).slice(0, targetLength),
      hasNextPage
    };
  };

  /**
   * Синхронизирует уже загруженную часть списка после чтения уведомления
   */
  const syncLoadedNotificationsAfterRead = async (): Promise<void> => {
    if (!notifications.value.length) {
      return;
    }

    repeatSyncAfterRead = true;

    if (syncNotificationsAfterRead) {
      await syncNotificationsAfterRead;
      return;
    }

    syncNotificationsAfterRead = (async () => {
      isLoading.value = true;

      while (repeatSyncAfterRead) {
        repeatSyncAfterRead = false;
        const targetLength = notifications.value.length;
        const { items, hasNextPage } =
          await fetchNotificationWindow(targetLength);

        notifications.value = items;
        hasMore.value = hasNextPage;
      }
    })().finally(() => {
      isLoading.value = false;
      syncNotificationsAfterRead = null;
    });

    await syncNotificationsAfterRead;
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
      const enriched = await api.enrichNotifications(batch);
      notifications.value = sortNotifications(enriched);
      hasMore.value = batch.length >= PAGE_SIZE;
    } catch (error) {
      console.error('Ошибка загрузки уведомлений:', error);
    } finally {
      isLoading.value = false;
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
      const enrichedNotifications = await api.enrichNotifications(batch);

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
      batch.forEach(notification => notifications.value.unshift(notification));
    }
  };

  /**
   * Загрузить количество непрочитанных уведомлений для бейджа.
   */
  const loadUnreadCount = async (): Promise<number> => {
    // Если сервис уведомлений выключен, сразу сбрасываем счетчик.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      unreadCount.value = 0;
      return 0;
    }

    // Сохраняем идентификатор текущего запроса для защиты от race condition.
    const requestId = ++lastUnreadRequestId;

    try {
      // Запрашиваем количество непрочитанных уведомлений.
      const result = await api.fetchUnreadCount();

      // Если за время запроса был запущен более новый запрос, не обновляем состояние.
      if (requestId !== lastUnreadRequestId) {
        return unreadCount.value;
      }

      // Обновляем локальное состояние актуальным значением.
      unreadCount.value = result.count;
      return result.count;
    } catch (error) {
      // Логируем ошибку и возвращаем последнее известное значение.
      console.error('Ошибка загрузки счётчика непрочитанных:', error);

      return unreadCount.value;
    }
  };

  /**
   * Отметить одно уведомление как прочитанное.
   */
  const markRead = async (notificationUuid: string): Promise<void> => {
    try {
      const latestUnreadNonSystemPushNotification =
        getLatestUnreadNonSystemPushNotification();
      const shouldHideAllNonSystemPushNotifications =
        latestUnreadNonSystemPushNotification?.uuid === notificationUuid;
      const cutoffIsoString = shouldHideAllNonSystemPushNotifications
        ? latestUnreadNonSystemPushNotification?.createdAt ?? null
        : null;

      await api.markAsRead(notificationUuid);

      // Сразу обновляем локальное состояние, чтобы popup исчезал без ожидания следующей загрузки.
      markNotificationAsReadLocally(notificationUuid);

      // Если пользователь прочитал самое новое несистемное popup-уведомление, более старые несистемные больше не показываем. Системные оставляем
      if (shouldHideAllNonSystemPushNotifications) {
        setNonSystemPushNotificationCutoff(cutoffIsoString);
        removeNonSystemPushNotifications();
      } else {
        removePushNotification(notificationUuid);
      }

      await syncLoadedNotificationsAfterRead();

      // Отдельно синхронизируем удаление popup-уведомления между вкладками.
      broadcastReadNotification({
        notificationUuid,
        shouldHideAllNonSystemPushNotifications,
        cutoffIsoString
      });

      const count = await loadUnreadCount();
      setUnreadCount(count);
      broadcastUnread(count);
    } catch (error) {
      console.error('Ошибка отметки уведомления:', error);
    }
  };

  /**
   * Настройка WebSocket соединения для получения уведомлений в реальном времени.
   */
  const setupWebSockets = (): void => {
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
      console.log('WebSocket: подключено к сервису уведомлений');
      void loadUnreadCount();
    });

    socket.on('notification', async (notification: INotification) => {
      if (!notification.isRead) {
        syncUnreadCount(unreadCount.value + 1);
        void playNotificationSound(notification.uuid);
      }

      enqueueNotification(notification);

      const count = await loadUnreadCount();
      syncUnreadCount(count);
    });

    socket.on('disconnect', reason => {
      console.log('WebSocket: отключено от сервиса уведомлений:', reason);
    });

    socket.on('connect_error', error => {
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
    hasMore,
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
    enqueueNotification,
    flushQueue,
    loadUnreadCount,
    markRead,
    setupWebSockets,
    cleanupWebSockets,
    clearPushNotifications,
    rebuildPushNotificationPool
  };
});
