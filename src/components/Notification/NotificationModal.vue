<template>
  <ModalRight
    class="notification-modal"
    data-testid="NotificationModal"
    data-tour-id="NotificationModal-Main"
    display-close-btn
    :open="props.open"
    @unmount-close="close"
    @unmount-support="startThisTour"
  >
    <template #title>Уведомления</template>

    <div
      v-if="
        notificationStore.isLoading &&
        notificationStore.getNotifications.length === 0
      "
      class="notification-modal__loading"
      data-testid="NotificationModal-Loading"
    >
      <YLoader data-testid="NotificationModal-Loading-Loader" />
    </div>

    <div
      v-else-if="
        notificationStore.unreadNotifications.length === 0 &&
        notificationStore.readNotifications.length === 0
      "
      class="notification-modal__empty"
      data-testid="NotificationModal-Empty"
      data-tour-id="NotificationModal-Empty"
    >
      Уведомлений пока нет
    </div>

    <div
      v-else
      class="notification-modal__content"
      data-testid="NotificationModal-List"
      data-tour-id="NotificationModal-List"
    >
      <TransitionGroup
        class="notification-modal__list"
        data-testid="NotificationModal-List"
        name="list"
        tag="div"
      >
        <NotificationMessage
          v-for="(item, index) in notificationStore.unreadNotifications"
          :key="`NotificationModal-unread-notification-${item.uuid}`"
          :data-testid="`NotificationModal-List-Unread-Item-${item.uuid}`"
          :data-tour-id="index === 0 ? 'NotificationModal-Message' : undefined"
          :notification="item"
          @click="onItemClick(item)"
          @entity-click="handleEntityClick"
          @read="notificationStore.markRead(item.uuid)"
        />

        <NotificationMessage
          v-for="(item, index) in notificationStore.readNotifications"
          :key="`NotificationModal-read-notification-${item.uuid}`"
          :data-testid="`NotificationModal-List-Read-Item-${item.uuid}`"
          :data-tour-id="
            index === 0 && !notificationStore.unreadNotifications.length
              ? 'NotificationModal-Message'
              : undefined
          "
          :notification="item"
          @click="onItemClick(item)"
          @entity-click="handleEntityClick"
          @read="notificationStore.markRead(item.uuid)"
        />
      </TransitionGroup>

      <div
        ref="loadMoreTrigger"
        class="notification-modal__load-more-trigger"
      ></div>
    </div>

    <template #bottom>
      <p
        v-if="notificationStore.markAllReadError"
        class="notification-modal__error"
        data-testid="NotificationModal-ReadAllError"
        role="alert"
      >
        {{ notificationStore.markAllReadError }}
      </p>

      <div
        class="notification-modal__buttons short-information__buttons center_block"
        data-testid="NotificationModal-Buttons"
      >
        <YButton
          class="short-information__button"
          data-testid="NotificationModal-Buttons-Close"
          data-tour-id="NotificationModal-Button-Zakryt-1"
          type="outline"
          @click="close"
        >
          Закрыть
        </YButton>
        <YButton
          class="short-information__button"
          data-testid="NotificationModal-Buttons-ReadAll"
          data-tour-id="NotificationModal-Button-ReadAll"
          type="primary"
          :aria-busy="notificationStore.isMarkingAllRead"
          :disabled="
            notificationStore.isMarkingAllRead ||
            notificationStore.isLoading ||
            (notificationStore.getUnreadCount === 0 &&
              notificationStore.unreadNotifications.length === 0)
          "
          @click="notificationStore.markAllRead"
        >
          {{ notificationStore.isMarkingAllRead ? 'Читаем…' : 'Прочитать все' }}
        </YButton>
      </div>
    </template>

    <ModalDetal
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalDetal"
      :open="state.isShowDetalModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalProduct
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalProduct"
      :open="state.isShowProductModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalCbed
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalCbed"
      :open="state.isShowCbedModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalMaterialInformation
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalMaterialInformation"
      :open="state.isShowMaterialModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalOpenFile
      data-testid="NotificationModal-ModalOpenFile"
      :open="state.isShowDocumentModal"
      :parametrs="state.selectedDocumentId"
      @unmount-close="unmountCloseModal"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { notificationModalTour } from './notification-modal.tour';
import {
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { useNotificationStore } from '@/stores/erp-notifications';
import type {
  INotification,
  INotificationModalProps,
  NotificationEntityModalType
} from '@/types/notification';
import ModalRight from '@/UI/ModalRight.vue';
import NotificationMessage from './NotificationMessage.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';

const notificationStore = useNotificationStore();
const props = defineProps<INotificationModalProps>();
const emit = defineEmits(['close']);
const loadMoreTrigger = useTemplateRef<HTMLElement | null>('loadMoreTrigger');

const observeLoadMoreTrigger = () => {
  nextTick(() => {
    if (!loadMoreTrigger.value) {
      return;
    }

    intersectionObserver.observe(loadMoreTrigger.value);
  });
};

const intersectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(async entry => {
      if (!entry.isIntersecting || !notificationStore.hasMore) {
        return;
      }
      await notificationStore.loadMore();
    });
  },
  {
    rootMargin: '0px 0px 50px 0px'
  }
);

const state = reactive({
  selectedEntityId: null as number | null,
  selectedDocumentId: null as number | null,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  isShowMaterialModal: false,
  isShowDocumentModal: false
});

const close = (): void => {
  emit('close');
};

const onItemClick = (item: INotification): void => {
  if (!item.isRead) {
    notificationStore.markRead(item.uuid);
  }
};

/**
 * Открывает связанную модалку по клику на ссылку из уведомления.
 *
 * @param payload Идентификатор и тип сущности уведомления.
 */
const handleEntityClick = ({
  id,
  type
}: {
  id: number;
  type: NotificationEntityModalType;
}): void => {
  state.selectedEntityId = id;
  switch (type) {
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
      // Сохраняем id документа, чтобы открыть карточку файла по клику.
      state.selectedDocumentId = id;
      state.isShowDocumentModal = true;
      break;
  }
};

/**
 * Сбрасывает состояние всех вложенных модальных окон уведомлений.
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

watch(
  () => [
    props.open,
    notificationStore.getNotifications.length,
    notificationStore.paginationRevision
  ],
  async ([isOpen]) => {
    intersectionObserver.disconnect();

    if (!isOpen) {
      return;
    }

    await observeLoadMoreTrigger();
  },
  { immediate: true }
);

onMounted(async () => {
  if (props.open) {
    await observeLoadMoreTrigger();
  }
});

onUnmounted(() => {
  intersectionObserver.disconnect();
});

const { startThisTour } = useTour(
  'notification-modal-tour',
  notificationModalTour
);
</script>

<style scoped>
.notification-modal__error {
  margin: 0 0 12px;
  color: var(--status-errorDark);
}

.notification-modal__buttons {
  gap: 20px;
}

.notification-modal {
  min-width: 587px;
}

.notification-modal :deep(.modal-right__content) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.notification-modal :deep(.modal-right__main) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
}

.notification-modal__content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.notification-modal__list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.notification-modal__load-more-trigger {
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.notification-modal__loading,
.notification-modal__empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
