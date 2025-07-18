<template>
  <BasePage class="cutting-circle" data-testid="CuttingCircle">
    <template #title>
      Комплектация производства - Заготовительная операция - Резка круга /
      профиля
    </template>

    <template #default>
      <div class="cutting-circle__content">
        <TableOperationBodyNew :type-operation-id="state.type_operation_id" />
      </div>
    </template>
  </BasePage>

  <div data-testid="CuttingCircle">
    <h3 data-testid="CuttingCircle-Title">
      Комплектация производства - Заготовительная операция - Резка круга /
      профиля
    </h3>
    <TableOperationBody
      v-if="state.showTableOperation"
      :type_operation_id="state.type_operation_id"
      :name_operaiton="state.name_operation"
      data-testid="CuttingCircle-TableOperationBody-Main"
    />
    <div
      v-if="!state.type_operation_id"
      style="margin-top: 20px"
      data-testid="CuttingCircle-Div-NoOperationsFound"
    >
      Операций не найдено
    </div>
    <div class="btn-control" data-testid="CuttingCircle-Div-ButtonControl">
      <button
        class="btn-small"
        data-testid="CuttingCircle-Button-PrintAssignment"
      >
        Печать задания
      </button>
      <button
        class="btn-small btn-add"
        v-if="state.hasAcess"
        data-testid="CuttingCircle-Button-CreateWaybill"
      >
        Создать накладную на передачу заготовок на металлообработку
      </button>
    </div>
    <Loader v-if="state.loader" data-testid="CuttingCircle-Loader-Main" />
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody';
import TableOperationBodyNew from '@/components/Metalloworking/TableOperationBodyNew.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const operationStore = useOperationStore();
const state = reactive({
  name_operation: '',
  type_operation_id: null,
  showTableOperation: false,
  loader: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'circleProfileCutting',
      true
    )
  ),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

onMounted(async () => {
  // Получить все операции найти тип с отметкой и тогда показать
  state.loader = true;
  await operationStore.getAllTypeOperations();

  for (const item of state.getTypeOperations) {
    if (item.square) {
      state.type_operation_id = item.id;
      state.name_operation = item.name;
      state.showTableOperation = true;
      break;
    }
  }
  state.loader = false;
});
</script>
