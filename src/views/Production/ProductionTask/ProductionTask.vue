<template>
  <div>
    <h3>Производственные задания</h3>
    <div>
      <button class="btn-control">
        <button
          @click="$router.push('create-production-task')"
          class="btn btn-add"
        >
          Создание производственного задания
        </button>
      </button>
    </div>

    <TaskTable :items="state.getProductionTask" />
  </div>
</template>

<script setup>
import TaskTable from './TaskTable';
import { onMounted, reactive, computed } from 'vue';
import { useProductionTaskStore } from '../../../stores/production_task';

const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask)
});

onMounted(async () => {
  await productionTaskStore.getProductionTaskPagination({
    page: 1
  });
});
</script>

<style scoped>
.btn-control {
  height: auto;
}
.btn-control > button {
  margin-top: 0px;
}
</style>
