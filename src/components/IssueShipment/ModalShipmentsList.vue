<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="closeModal()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens"></div>

      <ShipmentList
        v-if="!state.isCloseModal"
        :modelsInclude="props.modelsInclude"
        :byCustomer="props.byCustomer"
        :showProductName="props.showProductName"
        :showBuyerName="props.showBuyerName"
        :width="'100%'"
        :musiltiselect="props.musiltiselect"
        @unmount_set="data => unmount('unmount_set', data)"
        @update_data="data => unmount('update_data', data)"
        @unmount_set_work="data => unmount('unmount_set_work', data)"
        @unmountMultiselect="data => unmount('unmountMultiselect', data)"
      />
    </div>
  </div>
</template>
<script setup>
/**
 * [TemplateDiscovery]:
 * /create-production-task Создание производственного задания
 * [DiscoveryConditions]:
 * Кликнул на "любую вкладку в разделе Формируем список/деталей"
 */

import { useModal } from '@/extensions/use-modal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import { reactive } from 'vue';

const emit = defineEmits(['unmount_set', 'update_data', 'unmount_set_work']);
const { destroyModalLeft, hiddens, destroyModalRight, destroyModalF } =
  useModal(emit);

const props = defineProps({
  modelsInclude: {
    type: Array,
    default: () => [] // [cbed, product, detal]
  },
  byCustomer: {
    type: Array,
    default: () => ['sclad', 'buyer']
  },
  showProductName: {
    type: Boolean,
    default: false
  },
  showBuyerName: {
    type: Boolean,
    default: false
  },
  musiltiselect: {
    type: Boolean,
    default: false
  }
});

const state = reactive({
  isCloseModal: false
});

const unmount = (event, data) => {
  emit(event, data);
  return closeModal();
};

const closeModal = () => {
  state.isCloseModal = true;
  return destroyModalF();
};
</script>

<style scoped>
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  height: 10000px;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1%;
  }
  to {
    width: 40%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 60%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 40vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
