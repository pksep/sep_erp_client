<template>
  <div>
    <h3>Комплектация Металлообработки</h3>
    <OpPgMetalloworking
      v-if="state.showTableOperation"
      :type_operation_id="state.type_operation_id"
      :name_operaiton="state.name_operaiton"
    />

    <div v-if="!state.type_operation_id" style="margin-top: 20px">
      Операций не найдено
    </div>

    <div class="btn-control">
      <button class="btn-small">Печать задания</button>
      <button class="btn-small btn-add" v-if="state.hasAcess">
        Создать накладную на передачу заготовок на металлообработку
      </button>
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import OpPgMetalloworking from '@/components/Metalloworking/TableOperation';
import { useStore } from 'vuex';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useOperationStore } from '@/stores/operation';

const store = useStore();
const authStore = useAuthStore();
const operationStore = useOperationStore();
const state = reactive({
  name_operaiton: '',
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
