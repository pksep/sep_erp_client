<template>
  <BasePage class="cutting-list" data-testid="CuttingList">
    <template #title>
      Комплектация производства - Заготовительная операция - Листовая Резка
    </template>

    <template #default>
      <div class="cutting-list__content">
        <TableOperationNew
          class="cutting-list__table"
          :items="stateOperations.items"
        />
      </div>
    </template>
  </BasePage>

  <div data-testid="CuttingList">
    <h3 data-testid="CuttingList-Title-ProductionAssemblySheetCutting">
      Комплектация производства - Заготовительная операция - Листовая Резка
    </h3>
    <TableOperationBody
      v-if="state.showTableOperation"
      :type_operation_id="state.type_operation_id"
      :name_operaiton="state.name_operation"
      data-testid="CuttingList-TableOperationBody-Main"
    />

    <div
      v-if="!state.type_operation_id"
      style="margin-top: 20px"
      data-testid="CuttingList-Div-NoOperationsFound"
    >
      Операций не найдено
    </div>

    <div class="btn-control" data-testid="CuttingList-Div-ButtonControl">
      <button class="btn-small" data-testid="CuttingList-Button-PrintOrder">
        Печать задания
      </button>
      <button
        class="btn-small btn-add"
        v-if="state.hasAcess"
        data-testid="CuttingList-Button-CreateShipment"
      >
        Создать накладную на передачу заготовок на металлообработку
      </button>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';
import TableOperationNew from '@/components/Metalloworking/TableOperationNew.vue';
import useMetalloworkingTableOperation from '@/components/Metalloworking/extensions/use-metalloworking-table-operation';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const operationStore = useOperationStore();

const { fetchOperations, state: stateOperations } =
  useMetalloworkingTableOperation(() => state.type_operation_id, {
    decorators: {
      fetch: calle => {
        return async () => {
          try {
            state.loader = true;
            return await calle();
          } finally {
            state.loader = false;
          }
        };
      }
    }
  });

const state = reactive({
  name_operation: '',
  type_operation_id: null,
  showTableOperation: false,
  loader: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'sheetCutting', true)
  ),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

onMounted(async () => {
  state.loader = true;
  await operationStore.getAllTypeOperations();

  for (const item of state.getTypeOperations) {
    if (item.list) {
      state.type_operation_id = item.id;
      state.name_operation = item.name;
      state.showTableOperation = true;
      break;
    }
  }
  state.loader = false;

  await fetchOperations();
});
</script>

<style lang="css" scoped>
.cutting-list {
}
.cutting-list__content {
}

.cutting-list__table {
  max-height: calc(100vh - 300px);
}
</style>
