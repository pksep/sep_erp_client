<template>
  <BasePage class="complect-metall" data-testid="CuttingMetall">
    <template #title> Комплектация Металлообработки </template>

    <template #default>
      <div class="complect-metall__content">
        <TableOperationBodyNew :type-operation-id="state.typeOperationId" />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useOperationStore } from '@/stores/operation';
import TableOperationBodyNew from '@/components/Metalloworking/TableOperationBodyNew.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const operationStore = useOperationStore();
const state = reactive({
  typeOperationId: null,
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});
onMounted(async () => {
  await operationStore.getAllTypeOperations();

  for (const item of state.getTypeOperations) {
    if (item.name === 'Комплектация металлобработки') {
      state.typeOperationId = item.id;
      break;
    }
  }
});
</script>
