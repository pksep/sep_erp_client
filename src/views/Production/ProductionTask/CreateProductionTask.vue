<template>
  <div>
    <h3>Создание производственного задания</h3>

    <CommonTable
      :items="state.getProductionTaskAss"
      :key="state.keyCommonTable"
      :typeWorking="'ass'"
    />
    <CommonTable
      :items="state.getProductionTaskMo"
      :key="state.keyCommonTable"
      :typeWorking="'metal'"
    />
  </div>
</template>

<script setup lang="ts">
import CommonTable from './CommonTable';
import { onMounted, reactive, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import {
  useProductionTaskStore,
  WorkingType
} from '../../../stores/production_task';

const productionTaskStore = useProductionTaskStore();

const state = reactive({
  keyCommonTable: uuidv4(),
  getProductionTaskAss: computed(
    () => productionTaskStore.getProductionTaskAss
  ),
  getProductionTaskMo: computed(() => productionTaskStore.getProductionTaskMo)
});

onMounted(async () => {
  await productionTaskStore.fetchPlanForProductionTask({
    workingType: WorkingType.ass
  });

  await productionTaskStore.fetchPlanForProductionTask({
    workingType: WorkingType.metall
  });

  console.log(productionTaskStore.getProductionTaskMo);
  state.keyCommonTable = uuidv4();
});
</script>
