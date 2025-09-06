<template>
  <ModalRight v-bind="props" width="1255px" @unmount-close="closeModal">
    <template #title>Действующие производственные задания</template>
    <div
      data-testid="ModalProductionTask-ContentWrapper"
      class="modal-production-task-content"
    >
      <YSwitch
        style="width: fit-content; margin-bottom: 10px"
        @change="unmountNavOrder"
        :items="['Все', 'Сборки', 'Металлообработки']"
        :default_item="false"
        data-testid="ModalProductionTask-MiniNavigation"
      />

      <TaskTable
        in-modal
        @unmount-click="selectRows"
        :show-status="true"
        :production-operation-type="state.productionOperationType"
        data-testid="ModalProductionTask-TaskTable"
      />
    </div>
    <div
      class="action-buttons center_block"
      data-testid="ModalProductionTask-ButtonControl"
    >
      <YButton
        type="outline"
        @click="closeModal"
        data-testid="ModalProductionTask-SaveButton"
      >
        Отменить
      </YButton>
      <YButton
        :disabled="!state.selectProductionTask"
        @click="selectProductionTask"
        data-testid="ModalProductionTask-SaveButton"
      >
        Добавить
      </YButton>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /create-production-task
 * [DiscoveryConditions]:
 * Кликнуть на фильтр Формируем список сборок/Деталей
 */
import { computed, nextTick, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import TaskTable from '@/views/Production/ProductionTask/TaskTable';
import { StockOrderType } from '@sep-erp-server/zod-shared';
import { IModalProductionTaskProps } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ModalRight from '@/UI/ModalRight.vue';

const productionTaskStore = useProductionTaskStore();

const props = defineProps<IModalProductionTaskProps>();
const emits = defineEmits(['select', 'unmount-close']);

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  selectProductionTask: null,
  productionOperationType: null
});

const selectRows = (item): void => {
  state.selectProductionTask = item;
};

const closeModal = () => {
  emits('unmount-close');
  state.selectProductionTask = null;
};

const selectProductionTask = (): void => {
  emits('select', state.selectProductionTask);
  closeModal();
};

const unmountNavOrder = async ({ index }): Promise<void> => {
  productionTaskStore.cleanProductionTask();
  await nextTick();
  if (index === 1) state.productionOperationType = StockOrderType.ass;
  else if (index === 2) state.productionOperationType = StockOrderType.metall;
  else state.productionOperationType = null;
};
</script>

<style scoped>
.modal-production-task-content {
  height: calc(100vh - 225px);
  padding: 15px;
  border-radius: 5px;
  background-color: var(--blue15);
}

.action-buttons {
  margin-top: 30px;
  box-shadow: 0 0 22px 0 #00000012;
  gap: 20px;
  padding: 15px;
  border-radius: 10px;
}

:deep(.task-table) {
  height: calc(100vh - 305px);
}
</style>
