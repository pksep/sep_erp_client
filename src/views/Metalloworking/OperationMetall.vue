<template>
  <BasePage class="operation-metall" data-testid="OperationMetall">
    <template #title> Операция: {{ state.nameOperaiton }} </template>

    <template #default>
      <div
        class="operation-metall__content"
        data-testid="OperationMetall-Wrapper"
      >
        <TableOperationBody
          data-testid="OperationMetall-Body"
          :parent-ids="state.parentIds"
          :q="state.q"
          :status="state.status"
          :type-operation-id="state.typeOperationId"
          :orders-ids="state.ordersIds"
          :order-type="state.orderType"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { onMounted, reactive } from 'vue';
import { OrderTypeEnum } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';

const route = useRoute();
const router = useRouter();

const state = reactive({
  nameOperaiton: null,
  typeOperationId: null,
  q: (route.query.q as string) || undefined,
  status: (route.query.status as string) || undefined,
  parentIds: (route.query.parentIds as string) || undefined,
  ordersIds: (route.query.ordersIds as string[] | string) || undefined,
  orderType: (route.query.orderType as OrderTypeEnum) || undefined
});
onMounted(async () => {
  state.typeOperationId = Number(route.params.operationId);
  state.nameOperaiton = route.params.operationName;
  if (!state.typeOperationId || !state.nameOperaiton) return router.back();
});
</script>

<style scoped>
th {
  word-break: break-all;
}
</style>
