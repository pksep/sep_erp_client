<template>
  <div>
    <h3>Создание производственного задания</h3>
    <HeadFilter @unmount="unmountRefreshFilter" />

    <div v-if="!state.loader">
      <CommonTable
        :items="state.getProductionTaskAss"
        :typeWorking="WorkingType.ass"
        @unmountChangePosition="unmountChangePosition"
        @unmountSavePosition="unmountSavePosition"
      />
      <CommonTable
        :items="state.getProductionTaskMo"
        :typeWorking="WorkingType.metall"
        @unmountChangePosition="unmountChangePosition"
        @unmountSavePosition="unmountSavePosition"
      />
      <TaskByUserTable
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
import HeadFilter from './HeadFilter';
import {
  useProductionTaskStore,
  WorkingType
} from '../../../stores/production_task';
import TaskByUserTable from './TaskByUserTable.vue';
import { useUsersStore } from '@/stores/users';
import { IFilterObjectProdTask } from './interfaces/interface';
import { ICreateProductionTaskData } from './CreateProductionTask.vue';
import { IProductionTaskPositions } from '../../../stores/production_task';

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
  userPositionTableKey: null
});

const unmountChangePosition = ({ items, typeWorking, userPositions }) => {
  // @ts-ignore: параметр items не используется
  items;

  if (typeWorking === WorkingType.ass) {
    state.involvedUsersAss = userPositions;
  } else if (typeWorking === WorkingType.metall) {
    state.involvedUsersMo = userPositions;
  }

  const merged = [];
  state.involvedUsersAss.forEach(item => {
    const dublicate = state.involvedUsersMo.find(item2 => item2.id === item.id);
    const newItem = {
      ...item,
      positionLength: item.positions.length
    };

    if (dublicate) {
      newItem.positionLength += dublicate.positions.length;
      state.involvedUsersMo = state.involvedUsersMo.filter(
        item2 => item2.id !== dublicate.id
      );
    }

    merged.push(newItem);
  });

  state.involvedUsersMo.forEach(el =>
    merged.push({ ...el, positionLength: el.positions.length })
  );

  state.userPositions = merged;
  state.userPositionTableKey = uuidv4();
};

const unmountSavePosition = async ({
  items,
  dueDate,
  typeWorking: typeWork
}) => {
  state.loader = true;
  const positions: IProductionTaskPositions[] = items.map(el => {
    return {
      id: el.id,
      quantity: Number(el.myQuantity),
      employes: el.selectedUsers.map(user => {
        return {
          id: user.id,
          tabel: user.tabel,
          login: user.login
        };
      })
    };
  });

  console.log(positions);
  const data: ICreateProductionTaskData = {
    typeWork,
    dueDate,
    positions
  };

  await productionTaskStore.createProductionTask(data);
  state.loader = false;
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
