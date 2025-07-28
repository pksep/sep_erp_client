<template>
  <BasePage class="cutting-circle" data-testid="CuttingCircle">
    <template #title> Резка круга профиля </template>

    <template #default>
      <div class="cutting-circle__content">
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
  // Получить все операции найти тип с отметкой и тогда показать
  await operationStore.getAllTypeOperations();

  for (const item of state.getTypeOperations) {
    if (item.square) {
      state.typeOperationId = item.id;
      break;
    }
  }
});
</script>
