import { defineStore } from 'pinia';
import { ref } from 'vue';
import notificationApi from '@/utils/api/notification-api';
import { useAuthStore } from './auth';
import { playNotificationSound } from '@/utils/notification-sound';
import type {
  ChatNotification,
  ChatNotificationSummary
} from './interface/chat-notifications.interface';

/** Счётчик чата использует общий авторизованный сокет сервиса уведомлений. */
export const useChatNotificationsStore = defineStore(
  'chat-notifications',
  () => {
    const unreadCount = ref(0);
    const mutedOnly = ref(false);
    let requestId = 0;
    let seenMessageKeys = new Set<string>();

    /** Обновляет счётчик без показа содержимого сообщений в ERP. */
    const load = async (
      playSound = false,
      createdMessage?: Pick<ChatNotification, 'source' | 'messageId'>
    ): Promise<void> => {
      const auth = useAuthStore().getAuth;
      if (!auth?.token) return;

      const currentRequestId = ++requestId;

      try {
        const result: ChatNotificationSummary = await notificationApi.get(
          '/chat-notifications',
          { parsed: true }
        );

        // Ответ предыдущего аккаунта или старого запроса не меняет текущий экран.
        if (
          currentRequestId !== requestId ||
          auth.id !== useAuthStore().getAuth?.id
        )
          return;

        unreadCount.value = result.unreadCount;
        mutedOnly.value = result.unreadCount > 0 && result.mutedOnly;

        const keys = new Set(
          result.notifications.map(item =>
            JSON.stringify([item.source, item.messageId])
          )
        );
        const newNotifications = result.notifications.filter(
          item =>
            !item.isMuted &&
            (!createdMessage ||
              (createdMessage.source === item.source &&
                createdMessage.messageId === item.messageId)) &&
            !seenMessageKeys.has(JSON.stringify([item.source, item.messageId]))
        );

        // Звук относится только к новому немутированному сообщению.
        if (playSound && newNotifications.length) {
          void playNotificationSound(
            `chat:${newNotifications[0].source}:${newNotifications[0].messageId}`
          );
        }

        seenMessageKeys = keys;
      } catch (error) {
        console.error('Ошибка загрузки уведомлений чата:', error);
      }
    };

    /** Очищает состояние при выходе, смене аккаунта или отключении сервиса. */
    const reset = (): void => {
      requestId += 1;
      unreadCount.value = 0;
      mutedOnly.value = false;
      seenMessageKeys.clear();
    };

    return {
      unreadCount,
      mutedOnly,
      load,
      reset
    };
  }
);
