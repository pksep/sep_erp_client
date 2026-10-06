<template>
  <BasePage
    class="operation-metall"
    data-testid="OperationMetall"
    data-tour-id="OperationMetall-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Операция: {{ state.nameOperaiton }} </template>

    <template #default>
      <div
        class="operation-metall__content"
        data-testid="OperationMetall-Wrapper"
      >
        <TableOperationBody
          data-testid="OperationMetall-Body"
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
import { operationMetallTour } from './operation-metall.tour';
import { useRouter } from 'vue-router';
import { onMounted, reactive } from 'vue';
import { OrderTypeEnum } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';

const router = useRouter();

const props = defineProps<{
  operationId: string;
  operationName: string;
  q?: string;
  status?: string;
  parentIds?: string;
  ordersIds?: string[] | string;
  orderType?: OrderTypeEnum;
}>();

const state = reactive({
  nameOperaiton: props.operationName,
  typeOperationId: Number(props.operationId),
  q: props.q,
  status: props.status,
  parentIds: props.parentIds,
  ordersIds: props.ordersIds,
  orderType: props.orderType
});

onMounted(async () => {
  if (!state.typeOperationId || !state.nameOperaiton) return router.back();
});

const { startThisTour } = useTour('operation-metall-tour', operationMetallTour);
</script>

<style scoped>
th {
  word-break: break-all;
}
</style>
