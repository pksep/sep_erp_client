<template>
  <div>
    <h3>Создание производственного задания</h3>

    <div v-if="!state.loader">
      <CommonTable
        :items="state.getProductionTaskAss"
        :key="state.keyCommonTable"
        :typeWorking="WorkingType.ass"
        @unmountChangePosition="unmountChangePosition"
        @unmountSavePosition="unmountSavePosition"
      />
      <CommonTable
        :items="state.getProductionTaskMo"
        :key="state.keyCommonTable"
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
import { onMounted, reactive, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import {
  useProductionTaskStore,
  WorkingType
} from '../../../stores/production_task';
import TaskByUserTable from './TaskByUserTable.vue';
import { useUsersStore } from '@/stores/users';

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
const unmountSavePosition = (items, typeWorking) => {};

onMounted(async () => {
  await productionTaskStore.fetchPlanForProductionTask({
    workingType: WorkingType.ass
  });

  await productionTaskStore.fetchPlanForProductionTask({
    workingType: WorkingType.metall
  });

  state.loader = false;

  state.keyCommonTable = uuidv4();
});
</script>
