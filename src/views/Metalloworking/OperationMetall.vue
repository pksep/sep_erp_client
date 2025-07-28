<template>
  <BasePage class="operation-metall" data-testid="OperationMetall">
    <template #title> Операция: {{ state.nameOperaiton }} </template>

    <template #default>
      <div class="operation-metall__content">
        <TableOperationBodyNew :type-operation-id="state.typeOperationId" />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { onMounted, reactive } from 'vue';
import TableOperationBodyNew from '@/components/Metalloworking/TableOperationBodyNew.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const route = useRoute();
const router = useRouter();

const state = reactive({
  nameOperaiton: null,
  typeOperationId: null
});
onMounted(async () => {
  state.typeOperationId = Number(route.params.operation);
  state.nameOperaiton = route.params.name_operation;
  if (!state.typeOperationId || !state.nameOperaiton) return router.back();
});
</script>

<style scoped>
th {
  word-break: break-all;
}
</style>
