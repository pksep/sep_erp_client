<template>
  <div>
    <h3>Создание производственного задания</h3>
    <HeadFilter @unmount="unmountRefreshFilter" />

    <div v-if="!state.loader">
      <CommonTable
        v-if="state.productionOperationType === WorkingType.ass"
        :items="state.getProductionTaskAss"
        :typeWorking="WorkingType.ass"
        @unmountSavePosition="unmountSavePosition"
      />
      <CommonTable
        v-if="state.productionOperationType === WorkingType.metall"
        :items="state.getProductionTaskMo"
        :typeWorking="WorkingType.metall"
        @unmountSavePosition="unmountSavePosition"
      />

      <div class="operation-block">
        <div v-if="state.uniqueOperationsAss.length">
          <OperationTable
            :work-type="WorkingType.ass"
            :title="'Операции Сборки'"
            :operations="state.uniqueOperationsAss"
            :key="state.keyOperationsTableAss"
            @unmount-update-operations="
              data => unmountUpdateOperations(data, WorkingType.ass)
            "
          />
          <CreateProductionTaskFooter
            @unmount-save-event="
              dueDate => createProductionTask(dueDate, WorkingType.ass)
            "
          />
        </div>
        <div v-if="state.uniqueOperationsMo.length">
          <OperationTable
            :work-type="WorkingType.metall"
            :title="'Операции Металлообркботки'"
            :operations="state.uniqueOperationsMo"
            :key="state.keyOperationsTableMo"
            @unmount-update-operations="
              data => unmountUpdateOperations(data, WorkingType.metall)
            "
          />
          <CreateProductionTaskFooter
            @unmount-save-event="
              dueDate => createProductionTask(dueDate, WorkingType.metall)
            "
          />
        </div>
      </div>

      <TaskByUsersTable
        v-if="state.userPositions.length"
        :userPositions="state.userPositions"
        :key="state.userPositionTableKey"
      />
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import CommonTable from './CommonTable.vue';
import { reactive, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import HeadFilter from './HeadFilter.vue';
import {
  ICreateProductionTaskData,
  useProductionTaskStore,
  WorkingType
} from '@/stores/production-task';
import TaskByUsersTable from '../TaskByUsersTable.vue';
import { useUsersStore } from '@/stores/users';
import { IFilterObjectProdTask } from '../interfaces/interface';
import OperationTable from '../OperationTable.vue';
import CreateProductionTaskFooter from './CreateProductionTaskFooter.vue';
import { showMessage } from '@/js/';
import { copyObject } from '@/js/methods';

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
  keyOperationsTableAss: null,
  keyOperationsTableMo: null,

  productionOperationType: WorkingType.metall
});

const arrayByWorkType = (typeWork: WorkingType) =>
  typeWork === WorkingType.ass
    ? state.uniqueOperationsAss
    : state.uniqueOperationsMo;

const unmountSavePosition = async ({ items, typeWorking: typeWork }) => {
  if (typeWork === WorkingType.ass) {
    state.uniqueOperationsAss = [];
    state.assemblyPositions = [];
  }
  if (typeWork === WorkingType.metall) {
    state.uniqueOperationsMo = [];
    state.metaloworkingPositions = [];
  }

  const useArray = arrayByWorkType(typeWork);

  for (const item of items) {
    const opers = item.entity?.techProcesses?.operations;
    if (!opers) continue;

    if (typeWork === WorkingType.ass) state.assemblyPositions.push(item);
    if (typeWork === WorkingType.metall)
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
  if (typeWork === WorkingType.ass) state.keyOperationsTableAss = uuidv4();
  if (typeWork === WorkingType.metall) state.keyOperationsTableMo = uuidv4();
};

const unmountRefreshFilter = async (filters: IFilterObjectProdTask) => {
  state.loader = true;
  const parametrs = {
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    onlyDeficit: filters.onlyDeficit
  };

  state.productionOperationType = filters.productionOperationType;

  await productionTaskStore.fetchPlanForProductionTask({
    workingType: filters.productionOperationType,
    ...parametrs
  });
  state.loader = false;
};

const unmountUpdateOperations = (operations, workingType: WorkingType) =>
  console.log('unmountUpdateOperations: ', operations, workingType);

const createProductionTask = async (dueDate: Date, typeWork: WorkingType) => {
  const productionOperations =
    typeWork === WorkingType.metall
      ? state.metaloworkingPositions
      : state.assemblyPositions;

  const operations =
    typeWork === WorkingType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss;

  for (const item of productionOperations) {
    item.operationPositions = operations
      .map(operation => {
        const filtersMyPositions = operation.productionOperatioins.filter(
          position => position.id === item.id
        );

        return filtersMyPositions.map(el => ({
          id: operation.id,
          full_name: operation.full_name,
          tOperationId: operation.tOperationId,
          employeeIds: el.selectedUsers
        }));
      })
      .filter(operation => operation.length)
      .flat();
  }

  const data: ICreateProductionTaskData = {
    dueDate,
    typeWork,
    productionOperationPos: productionOperations.map(el => ({
      id: el.id,
      quantity: el.myQuantity,
      operationPositions: el.operationPositions
    }))
  };

  state.loader = true;
  const result = await productionTaskStore.createProductionTask(data);

  result
    ? showMessage('', 'Производственное задание успешно создано', 's')
    : showMessage(
        '',
        'Произошла ошибка при создании производственного задания',
        'e'
      );

  productionOperations.length = 0;
  operations.length = 0;
  state.loader = false;
};
</script>

<style scoped>
.operation-block {
  display: flex;
  flex-direction: column;
  width: 70%;
}
</style>
