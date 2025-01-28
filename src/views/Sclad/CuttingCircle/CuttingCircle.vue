<template>
  <div>
    <h3
      data-testid="CuttingCircle-Title-КомплектацияПроизводстваЗаготовительнаяОперацияРезкаКругаПрофиля"
    >
      Комплектация производства - Заготовительная операция - Резка круга /
      профиля
    </h3>
    <TableOperationBody
      v-if="state.showTableOperation"
      :type_operation_id="state.type_operation_id"
      :name_operaiton="state.name_operation"
      data-testid="CuttingCircle-TableOperationBody-Основной"
    />

    <div
      v-if="!state.type_operation_id"
      style="margin-top: 20px"
      data-testid="CuttingCircle-Div-ОперацийНеНайдено"
    >
      Операций не найдено
    </div>

    <div class="btn-control" data-testid="CuttingCircle-Div-ButtonControl">
      <button
        class="btn-small"
        data-testid="CuttingCircle-Button-ПечатьЗадания"
      >
        Печать задания
      </button>
      <button
        class="btn-small btn-add"
        v-if="state.hasAcess"
        data-testid="CuttingCircle-Button-СоздатьНакладную"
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
import TableOperationBody from '@/components/Metalloworking/TableOperationBody';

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
