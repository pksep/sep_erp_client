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
import { useRouter, useRoute } from 'vue-router';

import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Assembly/TableOperationBody.vue';

const router = useRouter();
const route = useRoute();

const state = reactive<{
  operationName: string | null;
  operationId: number | null;
  dataTestid: string;
  q?: string;
  status?: string;
  parentIds?: string;
  ordersIds?: string[] | string;
  orderType?: OrderTypeEnum;
}>({
  operationName: null,
  operationId: null,
  dataTestid: 'OperationAssemble-Section',
  q: (route.query.q as string) || undefined,
  status: (route.query.status as string) || undefined,
  parentIds: (route.query.parentIds as string) || undefined,
  ordersIds: (route.query.ordersIds as string[] | string) || undefined,
  orderType: (route.query.orderType as OrderTypeEnum) || undefined
});

onBeforeMount(async () => {
  state.operationId = Number(route.params.operationId);
  state.operationName = String(route.params.operationName);
  if (!state.operationId || !state.operationName) return router.back();
});
</script>
