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
        <OperationTable
          :work-type="WorkingType.ass"
          :title="'Операции Сборки'"
          :operations="state.uniqueOperationsAss"
          :key="state.keyOperationsTable"
        />
        <OperationTable
          :work-type="WorkingType.metall"
          :title="'Операции Металлообркботки'"
          :operations="state.uniqueOperationsMo"
          :key="state.keyOperationsTable"
        />
      </div>

      <TaskByUsersTable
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
import { useProductionTaskStore, WorkingType } from '@/stores/production-task';
import TaskByUsersTable from './TaskByUsersTable.vue';
import { useUsersStore } from '@/stores/users';
import { IFilterObjectProdTask } from './interfaces/interface';
import OperationTable from './OperationTable.vue';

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
  uniqueOperationsMo: [],
  uniqueOperationsAss: [],
  keyOperationsTable: null
});

const unmountSavePosition = async ({
  items,
  dueDate,
  typeWorking: typeWork
}) => {
  state.uniqueOperationsAss = [];
  state.uniqueOperationsMo = [];

  const useArray =
    typeWork === WorkingType.ass
      ? state.uniqueOperationsAss
      : state.uniqueOperationsMo;

  useArray['uniqueEntityIds'] = [];

  for (const item of items) {
    const opers = item.entity?.techProcesses?.operations;
    if (!opers) continue;
    for (const operation of opers) {
      const findOper = useArray.find(
        el => el.tOperationId === operation.tOperationId
      );

      if (!findOper) {
        useArray.push({
          ...operation,
          counts: 1,
          uniqueEntityIds: []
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

  state.keyOperationsTable = uuidv4();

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
</script>

<style scoped>
.operation-block {
  display: flex;
  flex-direction: column;
  width: 70%;
}
</style>
