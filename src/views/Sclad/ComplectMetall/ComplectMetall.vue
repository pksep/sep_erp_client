<template>
  <BasePage class="complect-metall" data-testid="CuttingMetall">
    <template #title> Комплектация Металлообработки </template>

    <template #default>
      <div class="complect-metall__content">
        <TableOperationBodyNew :type-operation-id="state.type_operation_id" />
      </div>
    </template>
  </BasePage>

  <div data-testid="ComplectMetall-MetalworkComplectation-Container">
    <h3 data-testid="ComplectMetall-MetalworkComplectation-Heading">
      Комплектация Металлообработки
    </h3>
    <TableOperationBody
      v-if="state.showTableOperation"
      :type_operation_id="state.type_operation_id"
      :name_operaiton="state.name_operation"
      data-testid="ComplectMetall-MetalworkComplectation-TableOperationBody"
    />
    <div
      v-if="!state.type_operation_id"
      style="margin-top: 20px"
      data-testid="ComplectMetall-MetalworkComplectation-NoOperationsFound"
    >
      Операций не найдено
    </div>
    <div
      class="btn-control"
      data-testid="ComplectMetall-MetalworkComplectation-ButtonControl"
    >
      <button
        class="btn-small"
        data-testid="ComplectMetall-MetalworkComplectation-PrintButton"
      >
        Печать задания
      </button>
      <button
        class="btn-small btn-add"
        v-if="state.hasAcess"
        data-testid="ComplectMetall-MetalworkComplectation-CreateWaybillButton"
      >
        Создать накладную на передачу заготовок на металлообработку
      </button>
    </div>
    <Loader
      v-if="state.loader"
      data-testid="ComplectMetall-MetalworkComplectation-Loader"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';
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
      'metalworkingPackage',
      true
    )
  ),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});
onMounted(async () => {
  state.loader = true;
  await operationStore.getAllTypeOperations();

  for (const item of state.getTypeOperations) {
    if (item.name === 'Комплектация металлобработки') {
      state.type_operation_id = item.id;
      state.name_operation = item.name;
      state.showTableOperation = true;
      break;
    }
  }
  state.loader = false;
});
</script>
