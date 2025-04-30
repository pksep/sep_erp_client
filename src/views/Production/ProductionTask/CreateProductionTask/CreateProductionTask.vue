<template>
  <div data-testid="CreateProductionTask-Container">
    <h3 data-testid="CreateProductionTask-Title">
      Создание производственного задания
    </h3>
    <div class="container__header">
      <HeadFilter
        @unmount="unmountRefreshFilter"
        data-testid="CreateProductionTask-HeadFilter"
      />
      <InformationBlocks
        v-if="state.historySearch?.byOrder?.orderId"
        :shipment-ids="state.historySearch.byOrder.orderId"
      />
      <div data-testid="CreateProductionTask-Description-Container">
        <h3 data-testid="CreateProductionTask-Description-Header">
          Примечание
        </h3>
        <textarea
          maxlength="250"
          v-model="state.description"
          data-testid="CreateProductionTask-Description-Textarea"
        ></textarea>
      </div>
    </div>

    <div v-if="!state.loader" data-testid="CreateProductionTask-Content">
      <CommonTable
        v-if="state.productionOperationType === StockOrderType.ass"
        :items="state.getProductionTaskAss"
        :key="state.getProductionTaskAss.length"
        :type-working="StockOrderType.ass"
        @unmount-add-position="item => unmountPosition(item, true)"
        data-testid="CreateProductionTask-CommonTable-Ass"
      />
      <CommonTable
        v-if="state.productionOperationType === StockOrderType.metall"
        :items="state.getProductionTaskMo"
        :type-working="StockOrderType.metall"
        :key="state.getProductionTaskMo.length"
        @unmount-add-position="item => unmountPosition(item, true)"
        data-testid="CreateProductionTask-CommonTable-Metall"
      />

      <div
        data-testid="CreateProductionTask-SelectedPositions"
        v-if="state.selectedPositionPO.length"
      >
        <h3 data-testid="CreateProductionTask-SelectedPositions-Title">
          Выбранные позиции
        </h3>
        <CommonTable
          :items="state.selectedPositionPO"
          :key="state.selectedPositionPO.length"
          :type-working="state.selectTypeForCreatePZ"
          :change-priory-idx="true"
          :delite-position="true"
          @unmount-add-position="unmountRemovePosition"
          data-testid="CreateProductionTask-CommonTable-SelectedPositions"
        />
        <button
          class="btn-small btn-add btn"
          @click="updateOperationList"
          data-testid="CommonTable-Footer-FormOperations"
        >
          Сформировать операции
        </button>
      </div>
      <div
        class="operation-block"
        data-testid="CreateProductionTask-OperationBlock"
      >
        <div
          v-if="state.uniqueOperationsAss.length"
          data-testid="CreateProductionTask-OperationBlock-Ass"
        >
          <OperationTable
            :work-type="StockOrderType.ass"
            :title="'Операции Сборки'"
            :operations="state.uniqueOperationsAss"
            :key="state.keyOperationsTableAss"
            data-testid="CreateProductionTask-OperationTable-Ass"
          />
          <CreateProductionTaskFooter
            @unmount-save-event="
              dueDate => createProductionTask(dueDate, StockOrderType.ass)
            "
            data-testid="CreateProductionTask-Footer-Ass"
          />
        </div>
        <div
          v-if="state.uniqueOperationsMo.length"
          data-testid="CreateProductionTask-OperationBlock-Metall"
        >
          <OperationTable
            :work-type="StockOrderType.metall"
            :title="'Операции Металлообркботки'"
            :operations="state.uniqueOperationsMo"
            :key="state.keyOperationsTableMo"
            @remove-item="removeUniqueOperation"
            data-testid="CreateProductionTask-OperationTable-Metall"
          />
          <CreateProductionTaskFooter
            @unmount-save-event="
              dueDate => createProductionTask(dueDate, StockOrderType.metall)
            "
            data-testid="CreateProductionTask-Footer-Metall"
          />
        </div>
      </div>

      <TaskByUsersTable
        v-if="state.userPositions.length"
        :userPositions="state.userPositions"
        :key="state.userPositionTableKey"
        data-testid="CreateProductionTask-TaskByUsersTable"
      />
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="CreateProductionTask-Loader" />
</template>

<script setup lang="ts">
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable';
import { reactive, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import HeadFilter from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilter';
import { useProductionTaskStore } from '@/stores/production-task';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable';
import { useUsersStore } from '@/stores/users';
import {
  IFilterObjectProdTask,
  IDescriptionFilters
} from './interfaces/interface';
import OperationTable from '@/views/Production/ProductionTask/OperationTable';
import CreateProductionTaskFooter from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTaskFooter';
import { showMessage } from '@/utils/';
import { ICreateProductionTaskData } from '@/stores/interfaces/production-task';
import { StockOrderType, copyObject } from '@sep-erp-server/zod-shared';
import InformationBlocks from '@/views/Production/ProductionTask/CreateProductionTask/InformationBlocks';

const productionTaskStore = useProductionTaskStore();
const usersStore = useUsersStore();

const state = reactive({
  loader: true,
  keyCommonTable: uuidv4(),
  getProductionTaskAss: computed(
    () => productionTaskStore.getProductionTaskAss
  ),
  getProductionTaskMo: computed(() => productionTaskStore.getProductionTaskMo),
  involvedUsersAss: [],
  involvedUsersMo: [],
  getUsers: computed(() => usersStore.getUsers),
  userPositions: [],
  userPositionTableKey: null,
  // Список операций из металлообработки для ПЗ
  uniqueOperationsMo: [],
  // Список операций из Сборки для ПЗ
  uniqueOperationsAss: [],
  // Выбранные металлообработки для ПЗ
  metaloworkingPositions: [],
  // Выбранные Сборки для ПЗ
  assemblyPositions: [],
  // Выбранные сборки / МО для приоритизации
  selectedPositionPO: [],
  // ВЫбранный тип для ПЗ
  selectTypeForCreatePZ: null,

  keyOperationsTableAss: null,
  keyOperationsTableMo: null,

  productionOperationType: StockOrderType.metall,
  historySearch: null,
  description: null
});

const arrayByWorkType = (typeWork: StockOrderType) =>
  typeWork === StockOrderType.ass
    ? state.uniqueOperationsAss
    : state.uniqueOperationsMo;

const unmountPosition = (
  { item, typeWorking: typeWork },
  isRemove: boolean = false
): void => {
  state.selectedPositionPO.push(item);
  // Отображаем список операций
  if (typeWork === StockOrderType.ass) {
    state.assemblyPositions.push(item);
    state.selectTypeForCreatePZ = StockOrderType.ass;
  } else if (typeWork === StockOrderType.metall) {
    state.metaloworkingPositions.push(item);
    state.selectTypeForCreatePZ = StockOrderType.metall;
  }

  if (isRemove) productionTaskStore.removeItemsForGoals(item, typeWork);
};

const unmountRefreshFilter = async (filters: IFilterObjectProdTask) => {
  clearAllState();

  state.loader = true;

  const parametrs = {
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    onlyDeficit: filters.onlyDeficit,
    workingType: filters.productionOperationType,
    childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
    searchStr: filters.searchStr,
    range: filters.range,
    typeOperationIds: filters.typeOperationIds
  };

  const detailSorting: IDescriptionFilters = {
    byOrder: filters.byOrder,
    onlyDeficit: filters.onlyDeficit,
    childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
    byParents: {
      cbedIds: filters.byParents.cbedIds,
      productIds: filters.byParents.productIds
    },
    typeOperationIds: filters.typeOperationIds
  };

  state.historySearch = detailSorting;
  state.productionOperationType = filters.productionOperationType;

  await productionTaskStore.fetchPlanForProductionTask(parametrs);

  state.loader = false;
};

const createProductionTask = async (
  dueDate: Date,
  typeWork: StockOrderType
) => {
  const productionOperations =
    typeWork === StockOrderType.metall
      ? state.metaloworkingPositions
      : state.assemblyPositions;

  // Добавляем приоритет
  productionOperations.forEach((el, inx) => (el.idx = inx));

  const operations =
    typeWork === StockOrderType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss;

  for (const item of productionOperations) {
    item.operationPositions = operations
      .map(operation => {
        const filtersMyPositions = operation.productionOperatioins.filter(
          position => position.id === item.id
        );

        return filtersMyPositions
          .map(el => {
            const currentOperation = el.entity.techProcesses.operations.filter(
              ops => ops.tOperationId === operation.tOperationId
            );

            return currentOperation.map(curOperation => ({
              id: curOperation.id,
              full_name: operation.full_name,
              tOperationId: operation.tOperationId,
              employeeIds: el.selectedUsers
            }));
          })
          .flat();
      })
      .filter(operation => operation.length)
      .flat();
  }

  const data: ICreateProductionTaskData = {
    dueDate,
    typeWork,
    details_filters: state.historySearch,
    productionOperationPos: productionOperations.map(el => ({
      id: el.id,
      idx: el.idx,
      quantity: el.myQuantity,
      operationPositions: el.operationPositions
    })),
    description: state.description
  };

  state.loader = true;
  const result = await productionTaskStore.fetchCreateProductionTask(data);

  result
    ? showMessage('', 'Производственное задание успешно создано', 's')
    : showMessage(
        '',
        'Произошла ошибка при создании производственного задания',
        'e'
      );

  window.location.reload();
  state.loader = false;
};

const updateOperationList = (): void => {
  state.uniqueOperationsAss.length = 0;
  state.uniqueOperationsMo.length = 0;

  const useArrayOperations = arrayByWorkType(state.selectTypeForCreatePZ);
  const useArray =
    state.selectTypeForCreatePZ === StockOrderType.ass
      ? state.assemblyPositions
      : state.metaloworkingPositions;

  for (const item of useArray) {
    const opers = item.entity?.techProcesses?.operations;
    if (!opers) continue;

    // Формируем список уникальных операций
    for (const operation of opers) {
      const findOper = useArrayOperations.find(
        el => el.tOperationId === operation.tOperationId
      );

      item.selectedUsers.length = 0;

      if (!findOper) {
        useArrayOperations.push({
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

  if (state.selectTypeForCreatePZ === StockOrderType.ass) {
    state.keyOperationsTableAss = uuidv4();
  } else if (state.selectTypeForCreatePZ === StockOrderType.metall) {
    state.keyOperationsTableMo = uuidv4();
  }
};

const unmountRemovePosition = ({ item }): void => {
  productionTaskStore.addItemsForGoals(item, state.productionOperationType);
  state.selectedPositionPO = state.selectedPositionPO.filter(
    el => el.id !== item.id
  );

  if (state.selectTypeForCreatePZ === StockOrderType.ass) {
    state.assemblyPositions = state.assemblyPositions.filter(
      el => el.id !== item.id
    );
  } else {
    state.metaloworkingPositions = state.metaloworkingPositions.filter(
      el => el.id !== item.id
    );
  }
};

const clearAllState = (): void => {
  state.uniqueOperationsAss.length = 0;
  state.uniqueOperationsMo.length = 0;
  state.assemblyPositions.length = 0;
  state.metaloworkingPositions.length = 0;

  state.selectedPositionPO.length = 0;

  state.selectTypeForCreatePZ = null;
};

const removeUniqueOperation = (tOperationId: number): void => {
  if (state.selectTypeForCreatePZ === StockOrderType.ass) {
    state.uniqueOperationsAss = state.uniqueOperationsAss.filter(
      el => el.tOperationId !== tOperationId
    );
  } else {
    state.uniqueOperationsMo = state.uniqueOperationsMo.filter(
      el => el.tOperationId !== tOperationId
    );
  }
};
</script>

<style scoped>
.operation-block {
  display: flex;
  flex-direction: column;
  width: 70%;
}
.container__header {
  display: flex;
  justify-content: space-between;
}

textarea {
  width: 350px;
}
</style>
