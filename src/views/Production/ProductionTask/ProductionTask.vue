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

    <div class="table-container">
      <TaskTable
        :items="state.getProductionTask"
        @click="selectRows"
        @changeStatus="changeStatus"
      />
      <div>
        <TaskByUsersTable
          :productionTaskId="state.selectProductionTask?.id"
          :userPositions="state.userPositions"
          :key="state.userPositionTableKey"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import TaskTable from './TaskTable';
import TaskByUsersTable from './TaskByUsersTable';
import { onMounted, reactive, computed } from 'vue';
import { useProductionTaskStore } from '../../../stores/production_task';

const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  userPositions: [],
  selectProductionTask: null,
  userPositionTableKey: null
});

const selectRows = item => {
  const { positions } = item;
  state.userPositions = [];
  state.selectProductionTask = item;

  for (const position of positions) {
    for (const user of position.employes) {
      const findUser = state.userPositions.find(el => user.id === el.id);
      if (!findUser) {
        state.userPositions.push({
          positionLength: 1,
          ...user
        });
      } else findUser.positionLength++;
    }
  }
};

const changeStatus = async item => {
  await productionTaskStore.updateStatusProductionTask({
    productionTaskId: item.id,
    status: item.status
  });
};

onMounted(async () => {
  productionTaskStore.cleanProductionTask();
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
.table-container {
  display: flex;
}
</style>
