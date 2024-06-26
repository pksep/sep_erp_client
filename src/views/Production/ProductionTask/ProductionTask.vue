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
  console.log('selectRows: ', item);
  const { operation_pos } = item;
  state.userPositions = [];
  state.selectProductionTask = item;

  for (const operation of operation_pos) {
    for (const userId of operation.employeeIds) {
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
