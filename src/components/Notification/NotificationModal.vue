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
        ref="listRef"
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

        <div
          v-if="notificationStore.hasMore"
          ref="loadMoreTrigger"
          class="notification-modal__load-more-trigger"
        ></div>
      </TransitionGroup>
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
import { nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { useNotificationStore } from '@/stores/erp-notifications';
import type { INotification } from '@/api/notification-api';
import ModalRight from '@/UI/ModalRight.vue';
import NotificationMessage from './NotificationMessage.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';

const notificationStore = useNotificationStore();
const listRef = ref<HTMLElement | { $el?: HTMLElement } | null>(null);

const onScroll = async (e: Event) => {
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return;

  const isBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 50;

  if (isBottom && notificationStore.hasMore && !notificationStore.isLoading) {
    await notificationStore.loadMore();
  }
};

const getListElement = () => {
  const target = listRef.value;
  if (!target) return null;

  if (target instanceof HTMLElement) {
    return target;
  }

  return target.$el instanceof HTMLElement ? target.$el : null;
};

const bindScrollListener = () => {
  const el = getListElement();
  if (!el) return;

  el.removeEventListener('scroll', onScroll);
  el.addEventListener('scroll', onScroll, { passive: true });
};

const unbindScrollListener = () => {
  getListElement()?.removeEventListener('scroll', onScroll);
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

watch(
  () => [
    notificationStore.isModalOpen,
    notificationStore.getNotifications.length
  ],
  async ([isOpen, notificationsCount]) => {
    unbindScrollListener();

    if (!isOpen || notificationsCount === 0) return;

    await nextTick();
    bindScrollListener();
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  unbindScrollListener();
});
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
  gap: 15px;
}

.notification-modal__loading,
.notification-modal__empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
