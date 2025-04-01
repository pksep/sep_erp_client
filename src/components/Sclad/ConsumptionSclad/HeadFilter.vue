<template>
  <div class="block header_block" :data-testid="props.dataTestid">
    <DatePicterRange data-testid="HeadFilter-DatePicterRange" />
    <span data-testid="HeadFilter-Title">Заказчик: </span>
    <div>
      <select
        class="select-small"
        v-model="state.customerSelectOptions"
        data-testid="HeadFilter-CustomerSelect"
      >
        <option
          v-for="item of state.customerOptions"
          :key="item.key"
          :value="item.key"
          :data-testid="`HeadFilter-CustomerOption-${item.key === 'all' ? 'All' : item.value}`"
        >
          {{ item.value }}
        </option>
      </select>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';
import DatePicterRange from '@/UI/DatePicterRange';
import { IHeadFilter } from '../../../views/Sclad/ConsumptionSclad/interfaces/filter';
import type { IDataTestidProp } from '@/utils/types/types';

const emits = defineEmits(['unmount']);

const state = reactive({
  customerOptions: [
    { key: 'all', value: 'Все' },
    { key: ActionEntityTypes.buyer, value: 'Покупатель' },
    { key: ActionEntityTypes.stock_order, value: 'Склад' }
  ],
  customerSelectOptions: 'all'
});

const filter: IHeadFilter = {
  customer: state.customerSelectOptions
};

const props = defineProps<IDataTestidProp>();

watch(
  () => state.customerSelectOptions,
  () => {
    emits('unmount', filter);
  }
);
</script>
