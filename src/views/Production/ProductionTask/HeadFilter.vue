<template>
  <div>
    <div class="filter">
      <div>
        <h4>Формируем список сборок/Деталей</h4>
        <MiniNavigation
          @unmount="unmountNavOrder"
          :arrData="[
            'По плану МО/Сборка',
            'По заказу покупателя',
            'Только дефициты'
          ]"
          :default_item="false"
          :key="randomUUID"
        />

        <h4>Сортировка по родителям:</h4>
        <SelectObject :selectIsMany="true" @unmount="unmountSelectObjects" />
      </div>
    </div>

    <ShipmentsListModal
      :key="state.shipmentsModalKey"
      v-if="state.shipmentsModalKey"
      :byCustomer="['buyer']"
      @unmount_set="data => unmountShipments('buyer', data)"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import SelectObject from '@/UI/SelectObject';
import MiniNavigation from '@/UI/MiniNavigation';
import ShipmentsListModal from '@/components/IssueShipment/ShipmentsListModal';
import { IProdTaskState } from './interfaces/interface';

const emit = defineEmits(['unmount']);
const state = reactive<IProdTaskState>({
  filterObject: {
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    byOrder: {
      customer: null,
      orderId: null
    },
    onlyDeficit: false
  },

  shipmentsModalKey: null,
  shipmentsCustomer: ['sclad', 'buyer']
});

const randomUUID = () => uuidv4();

const unmountNavOrder = result => {
  state.filterObject.byOrder = {
    customer: null,
    orderId: null
  };

  state.filterObject.onlyDeficit = false;

  if (result === 2) {
    return (state.shipmentsModalKey = randomUUID());
  } else if (result === 3) {
    state.filterObject.onlyDeficit = true;
  }

  return emit('unmount', state.filterObject);
};

const unmountSelectObjects = result => {
  state.filterObject.byParents.productIds = result.products.map(el => el.id);
  state.filterObject.byParents.cbedIds = result.cbeds.map(el => el.id);
  state.filterObject.byParents.detalIds = result.detals.map(el => el.id);

  emit('unmount', state.filterObject);
};

const unmountShipments = (type: 'sclad' | 'buyer', data) => {
  state.filterObject.byOrder.orderId = data.id || null;
  state.filterObject.byOrder.customer = state.shipmentsCustomer[0] || null;

  emit('unmount', state.filterObject);
};

emit('unmount', state.filterObject);
</script>

<style scoped>
.filter {
  display: flex;
  width: 100%;
  justify-content: space-between;
}
</style>
