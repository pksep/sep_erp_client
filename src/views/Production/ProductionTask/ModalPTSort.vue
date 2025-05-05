<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalDetailsSorting-LeftDestroyModal"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalDetailsSorting-RightDestroyModal"
    >
      <div :style="hiddens" data-testid="ModalDetailsSorting-Hiddens">
        <h3 data-testid="ModalPTSort-Title">Выбрать позиции для ПЗ</h3>
        <div class="container__header">
          <HeadFilter
            @unmount="unmountRefreshFilter"
            data-testid="ModalPTSort-HeadFilter"
          />
        </div>

        <div v-if="!state.loader" data-testid="ModalPTSort-Content">
          <CommonTable
            v-if="props.productionOperationType === StockOrderType.ass"
            :items="state.getProductionTaskAss"
            :key="state.getProductionTaskAss.length"
            :type-working="StockOrderType.ass"
            @unmount-add-position="item => unmountPosition(item, true)"
            data-testid="ModalPTSort-CommonTable-Ass"
          />
          <CommonTable
            v-if="props.productionOperationType === StockOrderType.metall"
            :items="state.getProductionTaskMo"
            :type-working="StockOrderType.metall"
            :key="state.getProductionTaskMo.length"
            @unmount-add-position="item => unmountPosition(item, true)"
            data-testid="ModalPTSort-CommonTable-Metall"
          />

          <div
            data-testid="ModalPTSort-SelectedPositions"
            v-if="state.selectedPositionPO.length"
          >
            <h3 data-testid="ModalPTSort-SelectedPositions-Title">
              Выбранные позиции
            </h3>
            <CommonTable
              :items="state.selectedPositionPO"
              :key="state.selectedPositionPO.length"
              :type-working="props.productionOperationType"
              :change-priory-idx="true"
              :delite-position="true"
              @unmount-add-position="unmountRemovePosition"
              data-testid="CreateProductionTask-CommonTable-SelectedPositions"
            />
            <button
              class="btn-small btn-add btn"
              @click="unmountModal"
              data-testid="CommonTable-Footer-FormOperations"
            >
              Выбрать
            </button>
          </div>
        </div>
      </div>

      <Loader v-if="state.loader" />
    </div>
  </div>
</template>

<script setup lang="ts">
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import { reactive, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import HeadFilter from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilter.vue';
import { IFilterObjectProdTask } from './CreateProductionTask/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { StockOrderType } from '@sep-erp-server/zod-shared';
import Loader from '@/UI/Loader.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { useModal } from '@/extensions/use-modal';

interface IModalPTSortProps {
  productionOperationType: StockOrderType;
}

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps<IModalPTSortProps & IDataTestidProp>();

const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  keyCommonTable: uuidv4(),
  getProductionTaskAss: computed(
    () => productionTaskStore.getProductionTaskAss
  ),
  getProductionTaskMo: computed(() => productionTaskStore.getProductionTaskMo),
  // Выбранные металлообработки для ПЗ
  metaloworkingPositions: [],
  // Выбранные Сборки для ПЗ
  assemblyPositions: [],
  // Выбранные сборки / МО для приоритизации
  selectedPositionPO: []
});

const unmountRefreshFilter = async (filters: IFilterObjectProdTask) => {
  clearAllState();

  console.log('unmountRefreshFilter', filters);

  state.loader = true;

  const parametrs = {
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    onlyDeficit: filters.onlyDeficit,
    workingType: props.productionOperationType,
    childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
    searchStr: filters.searchStr,
    range: filters.range,
    typeOperationIds: filters.typeOperationIds
  };

  await productionTaskStore.fetchPlanForProductionTask(parametrs);

  state.loader = false;
};

const clearAllState = (): void => {
  state.assemblyPositions.length = 0;
  state.metaloworkingPositions.length = 0;

  state.selectedPositionPO.length = 0;
};

const unmountPosition = (
  { item, typeWorking: typeWork },
  isRemove: boolean = false
): void => {
  state.selectedPositionPO.push(item);
  // Отображаем список операций
  if (typeWork === StockOrderType.ass) {
    state.assemblyPositions.push(item);
  } else if (typeWork === StockOrderType.metall) {
    state.metaloworkingPositions.push(item);
  }

  if (isRemove) productionTaskStore.removeItemsForGoals(item, typeWork);
};

const unmountModal = () => {
  emits('unmount', state.selectedPositionPO);
  destroyModalF();
};
</script>

<style scoped>
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 90%;
}
.left-block-modal {
  width: 10%;
  animation: width-right 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 90%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 10%;
  }
}
@keyframes width-replace {
  from {
    width: 90%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 10%;
  }
  to {
    width: 0vw;
  }
}
</style>
