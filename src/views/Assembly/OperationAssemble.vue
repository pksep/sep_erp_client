<template>
  <BasePage data-testid="OperationAssemble">
    <template #title> Операция: {{ state.operationName }} </template>
    <TableOperationBody
      v-if="state.operationId && state.operationName"
      v-bind="state"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { onBeforeMount, reactive } from 'vue';
import { useRouter } from 'vue-router';

import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Assembly/TableOperationBody.vue';
import { OrderTypeEnum } from '@pksep/zod-shared';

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
  operationName: props.operationName,
  operationId: Number(props.operationId),
  dataTestid: 'OperationAssemble-Section',
  q: props.q,
  status: props.status,
  parentIds: props.parentIds,
  ordersIds: props.ordersIds,
  orderType: props.orderType
});

onBeforeMount(async () => {
  if (!state.operationId || !state.operationName) return router.back();
});
</script>
