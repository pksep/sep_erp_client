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
        :type-working="StockOrderType.ass"
        @unmount-save-position="unmountSavePosition"
        data-testid="CreateProductionTask-CommonTable-Ass"
      />
      <CommonTable
        v-if="state.productionOperationType === StockOrderType.metall"
        :items="state.getProductionTaskMo"
        :type-working="StockOrderType.metall"
        @unmount-save-position="unmountSavePosition"
        data-testid="CreateProductionTask-CommonTable-Metall"
      />

      <div data-testid="CreateProductionTask-SelectedPositions">
        <h3 data-testid="CreateProductionTask-SelectedPositions-Title">
          Выбранные позиции
        </h3>
        <CommonTable
          v-if="state.selectedPositionPO.length"
          :items="state.selectedPositionPO"
          :key="state.selectTypeForCreatePZ.length"
          :type-working="state.selectTypeForCreatePZ"
          :changePrioryIdx="true"
          data-testid="CreateProductionTask-CommonTable-SelectedPositions"
        />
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
import { copyObject, StockOrderType } from '@sep-erp-server/zod-shared';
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

const unmountSavePosition = async ({ items, typeWorking: typeWork }) => {
  state.selectedPositionPO = [];

  if (typeWork === StockOrderType.ass) {
    state.uniqueOperationsAss = [];
    state.assemblyPositions = [];
  }
  if (typeWork === StockOrderType.metall) {
    state.uniqueOperationsMo = [];
    state.metaloworkingPositions = [];
  }

  const useArray = arrayByWorkType(typeWork);

  for (const item of items) {
    const opers = item.entity?.techProcesses?.operations;
    if (!opers) continue;

    if (typeWork === StockOrderType.ass) state.assemblyPositions.push(item);
    if (typeWork === StockOrderType.metall)
      state.metaloworkingPositions.push(item);

    // Формируем список уникальных операций
    for (const operation of opers) {
      const findOper = useArray.find(
        el => el.tOperationId === operation.tOperationId
      );

      item.selectedUsers = [];

      if (!findOper) {
        useArray.push({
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

  // Отображаем список операций
  if (typeWork === StockOrderType.ass) {
    state.keyOperationsTableAss = uuidv4();
    state.selectedPositionPO = state.assemblyPositions;
    state.selectTypeForCreatePZ = StockOrderType.ass;
  } else if (typeWork === StockOrderType.metall) {
    state.keyOperationsTableMo = uuidv4();
    state.selectedPositionPO = state.metaloworkingPositions;
    state.selectTypeForCreatePZ = StockOrderType.metall;
  }
};

const unmountRefreshFilter = async (filters: IFilterObjectProdTask) => {
  state.loader = true;
  const parametrs = {
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    onlyDeficit: filters.onlyDeficit,
    workingType: filters.productionOperationType,
    searchStr: filters.searchStr
  };

  const detailSorting: IDescriptionFilters = {
    byOrder: filters.byOrder,
    onlyDeficit: filters.onlyDeficit,
    byParents: {
      cbedIds: filters.byParents.cbedIds,
      productIds: filters.byParents.productIds
    }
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

  productionOperations.length = 0;
  operations.length = 0;

  window.location.reload();
  state.loader = false;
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
