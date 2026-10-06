<template>
  <BasePage
    class="cutting-circle"
    data-testid="CuttingCircle"
    data-tour-id="CuttingCircle-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Резка круга профиля </template>

    <template #default>
      <div class="cutting-circle__content">
        <TableOperationBody
          :order-type="state.orderType"
          :orders-ids="state.ordersIds"
          :parent-ids="state.parentIds"
          :q="state.q"
          :status="state.status"
          :type-operation-id="state.typeOperationId"
        />
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { cuttingCircleTour } from './cutting-circle.tour';
import { computed, onMounted, reactive } from 'vue';
import { useOperationStore } from '@/stores/operation';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';
import { OrderTypeEnum } from '@pksep/zod-shared';

const operationStore = useOperationStore();

const props = defineProps<{
  q?: string;
  status?: string;
  parentIds?: string;
  ordersIds?: string[] | string;
  orderType?: OrderTypeEnum;
}>();

const state = reactive({
  typeOperationId: null,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  q: props.q,
  status: props.status,
  parentIds: props.parentIds,
  ordersIds: props.ordersIds,
  orderType: props.orderType
});

onMounted(async () => {
  // Получить все операции найти тип с отметкой и тогда показать
  await operationStore.getAllTypeOperations();

  for (const item of state.getTypeOperations) {
    if (item.square) {
      state.typeOperationId = item.id;
      break;
    }
  }
});

const { startThisTour } = useTour('cutting-circle-tour', cuttingCircleTour);
</script>
