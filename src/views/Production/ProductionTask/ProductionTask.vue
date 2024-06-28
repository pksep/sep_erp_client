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
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import TaskTable from './TaskTable';
import TaskByUsersTable from './TaskByUsersTable';
import { onMounted, reactive, computed } from 'vue';
import { useProductionTaskStore } from '../../../stores/production-task';
import { useUsersStore } from '@/stores/users';

const usersStore = useUsersStore();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  userPositions: [],
  selectProductionTask: null,
  userPositionTableKey: null,
  getUsers: computed(() => {
    return usersStore.getUsers;
  }),
  loader: true
});

const selectRows = item => {
  const { production_operation_pos } = item;
  state.userPositions = [];
  state.selectProductionTask = item;

  // В одной позиции может быть 1 и тот же пользователь, поэтому в 1 позиции он должен быть уникальным
  for (const productionOperation of production_operation_pos) {
    const { operationPositions } = productionOperation;
    const unicalsUsers = new Set();

    operationPositions.forEach(operation => {
      operation.forEach(({ employeeIds }) =>
        employeeIds.forEach(userId => unicalsUsers.add(userId))
      );
    });

    for (const userId of Array.from(unicalsUsers)) {
      const findUser = state.userPositions.find(el => userId === el.id);
      if (!findUser) {
        const userFullInformation = state.getUsers.find(el => el.id === userId);
        if (userFullInformation) {
          state.userPositions.push({
            positionLength: 1,
            ...userFullInformation
          });
        }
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
  state.loader = true;
  await productionTaskStore.getProductionTaskPagination({
    page: 1
  });
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  state.loader = false;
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
  height: fit-content;
}
</style>
