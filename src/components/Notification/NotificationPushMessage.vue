<template>
  <Transition>
    <div
      v-if="props.open && props.notifications.length"
      class="notification-push-message"
      data-testid="NotificationPushMessage"
    >
      <div
        v-for="(notification, index) in visibleNotifications"
        :key="notification.uuid"
        :class="[
          'notification-push-message__item',
          {
            'notification-push-message__item--primary': index === 0
          }
        ]"
        :data-testid="`NotificationPushMessage-${notification.uuid}`"
      >
        <NotificationMessage
          :notification="notification"
          @entity-click="handleEntityClick"
          @read="handleRead(notification.uuid)"
        />
      </div>

      <ModalOpenFile
        data-testid="NotificationPushMessage-ModalOpenFile"
        :open="state.isShowDocumentModal"
        :parametrs="state.selectedDocumentId"
        @unmount-close="unmountCloseModal"
      />
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import NotificationMessage from '@/components/Notification/NotificationMessage.vue';
import type {
  INotification,
  NotificationEntityModalType
} from '@/types/notification';

const props = defineProps<{
  open: boolean;
  notifications: INotification[];
}>();

const emit = defineEmits<{
  (
    e: 'entity-click',
    payload: { id: number; type: NotificationEntityModalType }
  ): void;
  (e: 'read', notificationUuid: string): void;
}>();

const state = reactive({
  selectedDocumentId: null as number | null,
  isShowDocumentModal: false
});

/**
 * Ограничивает количество одновременно видимых push-уведомлений.
 */
const visibleNotifications = computed<INotification[]>(() => {
  return props.notifications.slice(0, 3);
});

/**
 * Пробрасывает клик по ссылке сущности наружу
 */
const handleEntityClick = (payload: {
  id: number;
  type: NotificationEntityModalType;
}): void => {
  // Для документов открываем карточку файла прямо из push-уведомления.
  if (payload.type === 'document') {
    state.selectedDocumentId = payload.id;
    state.isShowDocumentModal = true;
    return;
  }

  emit('entity-click', payload);
};

/**
 * Пробрасывает попытку отметить уведомление прочитанным
 */
const handleRead = (notificationUuid: string): void => {
  // Передаем uuid конкретного уведомления, чтобы родитель мог снять его из пула
  emit('read', notificationUuid);
};

/**
 * Закрывает модалку документа и очищает выбранный id.
 */
const unmountCloseModal = (): void => {
  state.isShowDocumentModal = false;
  state.selectedDocumentId = null;
};
</script>

<style scoped>
.notification-push-message {
  position: fixed;
  top: calc(60px + 14px);
  left: calc(100vw - 548px);
  display: flex;
  z-index: 10;
  width: 527px;
  z-index: 8;
  flex-direction: column;
  gap: 10px;
}

.notification-push-message__item {
  width: 100%;
}

.notification-push-message__item--primary {
  position: relative;
}

.notification-push-message__item--primary::before,
.notification-push-message__item--primary::after {
  position: absolute;
  content: '';
  pointer-events: none;
  width: 0;
  height: 0;
  left: 282px;
  border-style: solid;
}

.notification-push-message__item--primary::before {
  top: -12px;
  border-width: 0 15px 20px 15px;
  border-color: transparent transparent var(--primary-color) transparent;
}

.notification-push-message__item--primary::after {
  top: -10px;
  border-width: 0 15px 20px 15px;
  border-color: transparent transparent var(--background-light-color)
    transparent;
}

.notification-push-message:deep(.modal-notification) {
  width: 100%;
  padding: 15px;
  gap: 10px;
  border-radius: 10px;
  border: 1px solid var(--primary-color);
  box-sizing: border-box;
}
</style>
