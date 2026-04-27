<template>
  <ModalRight
    class="notification-modal"
    data-testid="NotificationModal"
    display-close-btn
    :open="notificationStore.isModalOpen"
    @unmount-close="close"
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
    >
      Уведомлений пока нет
    </div>

    <div
      v-else
      class="notification-modal__content"
      data-testid="NotificationModal-List"
    >
      <TransitionGroup
        class="notification-modal__list"
        data-testid="NotificationModal-List"
        name="list"
        tag="div"
        @scroll="onScroll"
      >
        <NotificationMessage
          v-for="item in notificationStore.unreadNotifications"
          :key="`NotificationModal-unread-notification-${item.uuid}`"
          :data-testid="`NotificationModal-List-Unread-Item-${item.uuid}`"
          :notification="item"
          @click="onItemClick(item)"
          @entity-click="handleEntityClick"
          @read="notificationStore.markRead(item.uuid)"
        />

        <NotificationMessage
          v-for="item in notificationStore.readNotifications"
          :key="`NotificationModal-read-notification-${item.uuid}`"
          :data-testid="`NotificationModal-List-Read-Item-${item.uuid}`"
          :notification="item"
          @click="onItemClick(item)"
          @entity-click="handleEntityClick"
          @read="notificationStore.markRead(item.uuid)"
        />
      </TransitionGroup>
    </div>

    <div
      v-if="notificationStore.hasMore"
      ref="loadMoreTrigger"
      class="notification-modal__load-more-trigger"
    >
      <YLoader
        v-if="notificationStore.hasMore && notificationStore.isLoading"
        class="notification-modal__load-more-indicator"
        title=""
        :data-testid="`NotificationModal-List-Load-More`"
      />
    </div>

    <template #bottom>
      <div
        class="short-information__buttons center_block"
        data-testid="NotificationModal-Buttons"
      >
        <YButton
          class="short-information__button"
          data-testid="NotificationModal-Buttons-Close"
          type="outline"
          @click="close"
        >
          Закрыть
        </YButton>
      </div>
    </template>

    <ModalDetal
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalDetal"
      :open="state.isShowDetalModal"
      @unmount="unmountCloseModal"
    />

    <ModalProduct
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalProduct"
      :open="state.isShowProductModal"
      @unmount="unmountCloseModal"
    />

    <ModalCbed
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalCbed"
      :open="state.isShowCbedModal"
      @unmount="unmountCloseModal"
    />

    <ModalMaterialInformation
      :id="state.selectedEntityId"
      data-testid="NotificationModal-ModalMaterialInformation"
      :open="state.isShowMaterialModal"
      @unmount-close="unmountCloseModal"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useNotificationStore } from '@/stores/erp-notifications';
import type { INotification } from '@/api/notification-api';
import ModalRight from '@/UI/ModalRight.vue';
import NotificationMessage from './NotificationMessage.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';

const notificationStore = useNotificationStore();

const onScroll = async (e: Event) => {
  const el = e.target as HTMLElement;

  const isBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 50;

  if (isBottom && notificationStore.hasMore && !notificationStore.isLoading) {
    await notificationStore.loadMore();
  }
};

const state = reactive({
  selectedEntityId: null as number | null,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  isShowMaterialModal: false
});

const close = () => {
  notificationStore.closeModal();
};

const onItemClick = (item: INotification) => {
  if (!item.isRead) {
    notificationStore.markRead(item.uuid);
  }
};

const handleEntityClick = ({ id, type }: { id: number; type: string }) => {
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
  }
};

const unmountCloseModal = () => {
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowCbedModal = false;
  state.isShowMaterialModal = false;
  state.selectedEntityId = null;
};
</script>

<style scoped>
.notification-modal {
  min-width: 587px;
  overflow: hidden;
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
}

.notification-modal__content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 230px);
}

.notification-modal__list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
}

.notification-modal__loading,
.notification-modal__empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-modal__list > *:last-child {
  margin-bottom: 0 !important;
}

/* Анимации списка */
.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

/* Обеспечивает плавное перемещение остальных элементов при удалении/вставке */
.list-leave-active {
  position: absolute;
}

.notification-modal__load-more-indicator {
  height: 25px !important;
}
.notification-modal__load-more-indicator :deep(.loader__area) {
  height: inherit !important;
}
</style>
