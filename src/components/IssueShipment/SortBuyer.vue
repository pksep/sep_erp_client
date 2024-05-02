<template>
  <div class="main">
    <p>
      <button class="btn-small" @click="openBuyerModal">
        Выбрать Покупателя:
      </button>
      <span>{{
        state.set_buyer ? sliceNameHandle(state.set_buyer.name) : 'все'
      }}</span>
    </p>
    <BuyerModal
      :key="state.buyer_key"
      v-if="state.buyer_show"
      @unmount="unmount_buyer"
    />
  </div>
</template>

<script setup>
import { random } from 'lodash';
import { sliceName } from '@/js/methods';
import BuyerModal from '@/components/BaseBuyer/ListBuyer';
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

const openBuyerModal = () => {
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
