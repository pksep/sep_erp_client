<template>
  <ModalRight v-bind="props" width="1260px" @unmount-close="closeModal">
    <div data-testid="ModalProductionTask-RightContent">
      <div v-if="props.open" data-testid="ModalProductionTask-HiddenContent">
        <div data-testid="ModalProductionTask-ContentWrapper">
          <h3 data-testid="ModalProductionTask-Title">
            Действующие производственные задания
          </h3>

          <YSwitch
            @unmount="unmountNavOrder"
            :arr-data="['Сборки', 'МО']"
            :default_item="true"
            :default-index="1"
            data-testid="ModalProductionTask-MiniNavigation"
          />

          <TaskTable
            @unmount-click="selectRows"
            :show-status="true"
            :style="'height: 500px; width: 100%;'"
            :production-operation-type="state.productionOperationType"
            data-testid="ModalProductionTask-TaskTable"
          />

          <div
            class="btn-control out-btn-control wh_40p"
            v-if="state.selectProductionTask"
            data-testid="ModalProductionTask-ButtonControl"
          >
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="selectProductionTask"
              data-testid="ModalProductionTask-SaveButton"
            >
              Выбрать
            </button>
          </div>
        </div>
      </div>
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
import { computed, nextTick, reactive, watch } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import TaskTable from '@/views/Production/ProductionTask/TaskTable';
import { StockOrderType } from '@sep-erp-server/zod-shared';
import { IDataTestIdProp } from '@/components/Authorization/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { IModalProps } from 'sep-yui/dist/components/Modal/interface/interface';

interface IModalProductionTaskProps extends IDataTestIdProp, IModalProps {
  productionOperationType?: StockOrderType.ass | StockOrderType.metall;
}

const productionTaskStore = useProductionTaskStore();

const props = defineProps<IModalProductionTaskProps>();
const emits = defineEmits(['close', 'select']);

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  selectProductionTask: null,
  productionOperationType: null
});

const selectRows = (item): void => {
  state.selectProductionTask = item;
};

const closeModal = () => {
  emits('close');
};

const selectProductionTask = (): void => {
  if (!state.selectProductionTask) return;
  emits('select', state.selectProductionTask);
  closeModal();
};

const unmountNavOrder = async (inx: number): Promise<void> => {
  productionTaskStore.cleanProductionTask();
  await nextTick();
  if (inx === 2) state.productionOperationType = StockOrderType.ass;
  else if (inx === 3) state.productionOperationType = StockOrderType.metall;
  else state.productionOperationType = null;
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      if (props.productionOperationType) {
        state.productionOperationType = props.productionOperationType;
      }
    }
  }
);
</script>

<style scoped></style>
