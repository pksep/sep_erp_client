<template>
  <Transition>
    <div
      v-if="
        props.open &&
        (visibleNotifications.length || visibleTaskNotifications.length)
      "
      class="notification-push-message"
      data-testid="NotificationPushMessage"
      :class="{
        'notification-push-message--tasks': visibleTaskNotifications.length > 0
      }"
    >
      <TaskActivityNotification
        v-for="event in visibleTaskNotifications"
        :key="`board-${event.id}`"
        :event="event"
      />
      <div
        v-for="(notification, index) in visibleNotifications"
        :key="notification.uuid"
        :class="[
          'notification-push-message__item',
          {
            'notification-push-message__item--primary':
              index === 0 && !visibleTaskNotifications.length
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

      <ModalDetal
        :id="state.selectedEntityId"
        data-testid="NotificationPushMessage-ModalDetal"
        :open="state.isShowDetalModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalProduct
        :id="state.selectedEntityId"
        data-testid="NotificationPushMessage-ModalProduct"
        :open="state.isShowProductModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalCbed
        :id="state.selectedEntityId"
        data-testid="NotificationPushMessage-ModalCbed"
        :open="state.isShowCbedModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalMaterialInformation
        :id="state.selectedEntityId"
        data-testid="NotificationPushMessage-ModalMaterialInformation"
        :open="state.isShowMaterialModal"
        @unmount-close="unmountCloseModal"
      />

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
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import NotificationMessage from '@/components/Notification/NotificationMessage.vue';
import TaskActivityNotification from '@/views/TaskBoard/TaskActivityNotification.vue';
import type { INotificationPushMessageProps } from './interface/notification-push-message';
import { useAuthStore } from '@/stores/auth';
import type {
  INotification,
  NotificationEntityModalType
} from '@/types/notification';

const props = defineProps<INotificationPushMessageProps>();

// Очередь остаётся в истории, одновременно показываем не более трёх карточек доски.
const visibleTaskNotifications = computed(
  () => props.taskNotifications?.slice(0, 3) ?? []
);

const emit = defineEmits<{
  (e: 'read', notificationUuid: string): void;
}>();
const authStore = useAuthStore();

const state = reactive({
  selectedEntityId: null as number | null,
  selectedDocumentId: null as number | null,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  isShowMaterialModal: false,
  isShowDocumentModal: false
});

/**
 * Ограничивает количество одновременно видимых push-уведомлений.
 */
const visibleNotifications = computed<INotification[]>(() => {
  const currentUserId = authStore.getAuth?.id;

  return props.notifications
    .filter(notification => notification.userInfo?.id !== currentUserId)
    .slice(0, 3);
});

/**
 * Открывает связанную модалку по клику на сущность из push-уведомления.
 */
const handleEntityClick = (payload: {
  id: number;
  type: NotificationEntityModalType;
}): void => {
  // Сохраняем выбранную сущность, чтобы открыть соответствующую краткую информацию.
  state.selectedEntityId = payload.id;

  switch (payload.type) {
    case 'detal':
      state.isShowDetalModal = true;
      break;
    case 'product':
      state.isShowProductModal = true;
      break;
    case 'cbed':
      state.isShowCbedModal = true;
      break;
    case 'material':
      state.isShowMaterialModal = true;
      break;
    case 'document':
      // Для документов открываем карточку файла прямо из push-уведомления.
      state.selectedDocumentId = payload.id;
      state.isShowDocumentModal = true;
      break;
  }
};

/**
 * Пробрасывает попытку отметить уведомление прочитанным
 */
const handleRead = (notificationUuid: string): void => {
  // Передаем uuid конкретного уведомления, чтобы родитель мог снять его из пула
  emit('read', notificationUuid);
};

/**
 * Закрывает вложенные модалки и очищает выбранные идентификаторы.
 */
const unmountCloseModal = (): void => {
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowCbedModal = false;
  state.isShowMaterialModal = false;
  state.isShowDocumentModal = false;
  state.selectedEntityId = null;
  state.selectedDocumentId = null;
};
</script>

<style scoped>
.notification-push-message {
  position: fixed;
  top: calc(60px + 14px);
  left: calc(100vw - 548px);
  display: flex;
  z-index: 1111112;
  width: 527px;
  flex-direction: column;
  gap: 10px;
}

.notification-push-message__item {
  width: 100%;
}

.notification-push-message--tasks {
  left: auto;
  right: 15px;
  width: min(527px, calc(100vw - 30px));
  max-height: calc(100dvh - 90px);
  overflow-y: auto;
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
  border-color: transparent transparent var(--text-brand) transparent;
}

.notification-push-message__item--primary::after {
  top: -10px;
  border-width: 0 15px 20px 15px;
  border-color: transparent transparent var(--surface-input-primary) transparent;
}

.notification-push-message:deep(.modal-notification) {
  width: 100%;
  padding: 15px;
  gap: 10px;
  border-radius: 10px;
  border: 1px solid var(--text-brand);
  box-sizing: border-box;
}

.notification-push-message :deep(.task-activity-notification) {
  gap: 0;
}
</style>
