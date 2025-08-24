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
          <HeadFilterOld
            @unmount="unmountRefreshFilter"
            data-testid="ModalPTSort-HeadFilter"
          />
        </div>

        <div v-if="!state.loader" data-testid="ModalPTSort-Content">
          <CommonTableOld
            v-if="props.productionOperationType === StockOrderType.ass"
            :items="state.getProductionTaskAss"
            :key="state.getProductionTaskAss.length"
            :type-working="StockOrderType.ass"
            @unmount-add-position="item => unmountPosition(item, true)"
            data-testid="ModalPTSort-CommonTable-Ass"
          />
          <CommonTableOld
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
            <CommonTableOld
              :items="state.selectedPositionPO"
              :key="state.selectedPositionPO.length"
              :type-working="props.productionOperationType"
              :change-priory-idx="true"
              :delite-position="true"
              @unmount-add-position="unmountRemovePosition"
              data-testid="ModalPTSort-CommonTable-SelectedPositions"
            />

            <div
              v-if="state.uniqueOperations.length"
              data-testid="ModalPTSort-OperationBlock-Metall"
            >
              <OperationTableOld
                :work-type="props.productionOperationType"
                :title="'Операции'"
                :operations="state.uniqueOperations"
                :key="state.keyUniqueOperations"
                data-testid="ModalPTSort-OperationTable-Metall"
              />
            </div>
            <div class="btn-control">
              <button
                class="btn-small btn-add btn"
                @click="updateOperationList"
                data-testid="ModalPTSort-OperationBlock-FormOperations"
              >
                Сформировать операции
              </button>
              <button
                class="btn-small btn-add btn"
                @click="addingProductionTask"
                data-testid="ModalPTSort-OperationBlock-Select"
                v-if="state.uniqueOperations.length"
              >
                Добавить позиции в ПЗ
              </button>
            </div>
          </div>
        </div>
      </div>

      <Loader v-if="state.loader" />
    </div>
  </div>
</template>

<script setup lang="ts">
import CommonTableOld from '@/views/Production/ProductionTask/CreateProductionTask/CommonTableOld.vue';
import { reactive, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import HeadFilterOld from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilterOld.vue';
import { IFilterObjectProdTask } from './CreateProductionTask/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { StockOrderType, copyObject } from '@sep-erp-server/zod-shared';
import Loader from '@/UI/Loader.vue';
import { IDataTestidProp } from '@/utils/types/types';
import OperationTableOld from '@/views/Production/ProductionTask/OperationTableOld.vue';
import { useModal } from '@/extensions/use-modal';
import { showMessage } from '@/utils/';
import { useFormatPosition } from '../../../extensions/production-task/use-format-position';

interface IModalPTSortProps {
  productionOperationType: StockOrderType;
  productionTaskId: number;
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
  selectedPositionPO: [],
  // Операции из сформулированных позиций
  uniqueOperations: [],
  keyUniqueOperations: null
});

const unmountRefreshFilter = async (filters: IFilterObjectProdTask) => {
  clearAllState();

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
  emits('unmount');
  destroyModalF();
};

const updateOperationList = (): void => {
  state.uniqueOperations.length = 0;

  const useArray =
    props.productionOperationType === StockOrderType.ass
      ? state.assemblyPositions
      : state.metaloworkingPositions;

  for (const item of useArray) {
    const opers = item.entity?.techProcesses?.operations;
    if (!opers) continue;

    // Формируем список уникальных операций
    for (const operation of opers) {
      const findOper = state.uniqueOperations.find(
        el => el.tOperationId === operation.tOperationId
      );

      item.selectedUsers.length = 0;

      if (!findOper) {
        state.uniqueOperations.push({
          ...operation,
          counts: 1,
          productionOperatioins: copyObject([item])
        });
      } else {
        findOper.counts += 1;
        findOper.productionOperatioins.push(copyObject(item));
      }
    }
  }

  state.keyUniqueOperations = uuidv4();
};

const addingProductionTask = async () => {
  let productionOperations =
    props.productionOperationType === StockOrderType.metall
      ? state.metaloworkingPositions
      : state.assemblyPositions;

  // Добавляем приоритет
  productionOperations.forEach((el, inx) => (el.idx = inx));

  productionOperations = useFormatPosition(
    productionOperations,
    state.uniqueOperations
  );

  const data = {
    productionOperationPos: productionOperations.map(el => ({
      id: el.id,
      idx: el.idx,
      quantity: el.myQuantity,
      operationPositions: el.operationPositions
    })),
    productionTaskId: props.productionTaskId
  };

  state.loader = true;
  const result = await productionTaskStore.addingProductionTask(data);

  result
    ? showMessage('', 'Производственное задание успешно создано', 's')
    : showMessage(
        '',
        'Произошла ошибка при создании производственного задания',
        'e'
      );

  setTimeout(() => {
    unmountModal();
    state.loader = false;
  }, 1000);
};

const unmountRemovePosition = ({ item }): void => {
  productionTaskStore.addItemsForGoals(item, props.productionOperationType);
  state.selectedPositionPO = state.selectedPositionPO.filter(
    el => el.id !== item.id
  );

  if (props.productionOperationType === StockOrderType.ass) {
    state.assemblyPositions = state.assemblyPositions.filter(
      el => el.id !== item.id
    );
  } else {
    state.metaloworkingPositions = state.metaloworkingPositions.filter(
      el => el.id !== item.id
    );
  }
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
