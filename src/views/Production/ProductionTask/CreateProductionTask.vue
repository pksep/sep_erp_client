<template>
  <div>
    <h3>Создание производственного задания</h3>
    <HeadFilter @unmount="unmountRefreshFilter" />

    <div v-if="!state.loader">
      <CommonTable
        :items="state.getProductionTaskAss"
        :typeWorking="WorkingType.ass"
        @unmountSavePosition="unmountSavePosition"
      />
      <CommonTable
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
            :key="state.keyOperationsTable"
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
            :key="state.keyOperationsTable"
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
import TaskByUsersTable from './TaskByUsersTable.vue';
import { useUsersStore } from '@/stores/users';
import { IFilterObjectProdTask } from './interfaces/interface';
import OperationTable from './OperationTable.vue';
import CreateProductionTaskFooter from './CreateProductionTaskFooter.vue';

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
  keyOperationsTable: null
});

const arrayByWorkType = (typeWork: WorkingType) =>
  typeWork === WorkingType.ass
    ? state.uniqueOperationsAss
    : state.uniqueOperationsMo;

const unmountSavePosition = async ({
  items,
  dueDate,
  typeWorking: typeWork
}) => {
  state.uniqueOperationsAss = [];
  state.uniqueOperationsMo = [];

  state.metaloworkingPositions = [];
  state.assemblyPositions = [];

  const useArray = arrayByWorkType(typeWork);

  useArray['uniqueEntityIds'] = [];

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

      if (!findOper) {
        useArray.push({
          ...operation,
          counts: 1,
          selectedUsers: []
        });
      } else {
        findOper.counts += 1;
      }

      const findEntity = useArray['uniqueEntityIds'].find(entity => {
        if (entity['id'] === item.entity.id) {
          if (!item.type_izd) return entity;
          else if (item.type_izd === entity.typeIzd) return entity;
        }
      });

      if (!findEntity) {
        const newItem = {
          id: item.entity.id
        };
        if (item.type_izd) newItem['typeIzd'] = item.type_izd;
        useArray['uniqueEntityIds'].push(newItem);
      }
    }
  }

  // Отображаем список поераций
  state.keyOperationsTable = uuidv4();
  // metaloworkingPositions
  // assemblyPositions

  console.log(items, dueDate, typeWork);
};

const unmountRefreshFilter = async (filters: IFilterObjectProdTask) => {
  state.loader = true;

  console.log(filters);
  const parametrs = {
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    onlyDeficit: filters.onlyDeficit
  };

  await productionTaskStore.fetchPlanForProductionTask({
    workingType: WorkingType.ass,
    ...parametrs
  });

  await productionTaskStore.fetchPlanForProductionTask({
    workingType: WorkingType.metall,
    ...parametrs
  });
  state.loader = false;
};

const unmountUpdateOperations = (operations, workingType: WorkingType) => {
  if (workingType === WorkingType.ass) state.uniqueOperationsAss = operations;

  if (workingType === WorkingType.metall) state.uniqueOperationsMo = operations;
  console.log('unmountUpdateOperations: ', operations, workingType);
};

const createProductionTask = (dueDate: Date, typeWork: WorkingType) => {
  const productionOperations =
    typeWork === WorkingType.metall
      ? state.metaloworkingPositions
      : state.assemblyPositions;

  const operations =
    typeWork === WorkingType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss;

  const data: ICreateProductionTaskData = {
    dueDate,
    typeWork,
    positions: productionOperations.map(position => ({
      productionOperationId: position.id,
      quantity: position.myQuantity
    })),
    operations: operations.map(operation => ({
      techProcessesOperationId: operation.id,
      employes: operation.selectedUsers
    }))
  };
  console.log('createProductionTask: ', data);
  productionTaskStore.createProductionTask(data);
};
</script>

<style scoped>
.operation-block {
  display: flex;
  flex-direction: column;
  width: 70%;
}
</style>
