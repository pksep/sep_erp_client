<template>
  <div class="main" data-testid="SortBuyer-root">
    <p data-testid="SortBuyer-select-buyer-p">
      <button
        class="btn-small"
        @click="openModalListBuyer"
        data-testid="SortBuyer-select-buyer-button"
      >
        Выбрать Покупателя:
      </button>
      <span data-testid="SortBuyer-selected-buyer-name">
        {{ state.set_buyer ? sliceNameHandle(state.set_buyer.name) : 'все' }}
      </span>
    </p>
    <ModalListBuyer
      :key="state.buyer_key"
      v-if="state.buyer_show"
      @unmount="unmount_buyer"
      data-testid="SortBuyer-modal-list-buyer"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { sliceName } from '@sep-erp-server/zod-shared';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer';
import { reactive } from 'vue';

const emit = defineEmits(['unmount']);

const state = reactive({
  set_buyer: null,
  buyer_key: random(1, 999),
  buyer_show: false
});

const unmount_buyer = buyer => {
  state.set_buyer = buyer;
  emit('unmount', buyer?.id || 0);
};

const sliceNameHandle = str => {
  return sliceName(str);
};

const openModalListBuyer = () => {
  state.set_buyer = null;
  state.buyer_key = random(1, 999);
  state.buyer_show = true;
};
</script>

<style scoped>
.main {
  margin-left: 20px;
}
</style>
