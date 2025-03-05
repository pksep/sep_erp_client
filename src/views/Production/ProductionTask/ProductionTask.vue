<template>
  <div data-testid="ProductionTask-Container">
    <h3 data-testid="ProductionTask-Title">Производственные задания</h3>
    <div data-testid="ProductionTask-ButtonContainer">
      <div class="btn-control" data-testid="ProductionTask-ButtonControl">
        <button
          @click="$router.push('create-production-task')"
          class="btn btn-add"
          data-testid="ProductionTask-CreateButton"
        >
          Создание производственного задания
        </button>
      </div>
    </div>

    <div class="table-container" data-testid="ProductionTask-TableContainer">
      <TaskTable
        :items="state.getProductionTask"
        @unmount-click="selectRows"
        @unmount-dbclick="dbClickRows"
        @change-status="changeStatus"
        data-testid="ProductionTask-TaskTable"
      />
      <div data-testid="ProductionTask-TaskByUsersTableContainer">
        <TaskByUsersTable
          :production-task-id="state.selectProductionTaskId"
          :user-positions="state.userPositions"
          :key="state.userPositionTableKey"
          data-testid="ProductionTask-TaskByUsersTable"
        />
      </div>
      <ModalOneProductionTask
        :production-task-id="state.selectProductionTaskId"
        v-if="state.selectProductionTaskId && state.modalProductionTaskKey"
        :key="state.modalProductionTaskKey"
        :data-testid="`ProductionTask-ModalOneProductionTask${state.selectProductionTaskId}`"
      />
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="ProductionTask-Loader" />
</template>

<script setup lang="ts">
import TaskTable from '@/views/Production/ProductionTask/TaskTable';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable';
import { onMounted, reactive, computed } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils';
import { v4 as uuidv4 } from 'uuid';
import ModalOneProductionTask from '@/views/Production/ProductionTask/ModalOneProductionTask';
import random from 'lodash';

const usersStore = useUsersStore();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  userPositions: [],

  userPositionTableKey: null,
  getUsers: computed(() => {
    return usersStore.getUsers;
  }),

  loader: true,

  selectProductionTaskId: null,
  modalProductionTaskKey: null
});

const selectRows = (item: any): void => {
  const { production_operation_pos } = item;
  state.userPositions = [];
  state.selectProductionTaskId = item.id;

  // В одной позиции может быть 1 и тот же пользователь, поэтому в 1 позиции он должен быть уникальным
  for (const productionOperation of production_operation_pos) {
    const { operationPositions } = productionOperation;
    const unicalsUsers = new Set();

    operationPositions.forEach(operation =>
      operation.employeePositions.forEach(userPosition =>
        unicalsUsers.add(userPosition.userId)
      )
    );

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

  state.userPositionTableKey = random(1, 999);
};

const changeStatus = async (item: any): Promise<void> => {
  state.loader = true;
  await productionTaskStore.fetchUpdateStatusProductionTask({
    productionTaskId: item.id,
    status: item.status
  });
  state.loader = false;
};

const dbClickRows = (item: any): void => {
  const { id: _id } = item;
  if (!_id) return showMessage('', 'Произошла ошибка', 'w');
  state.selectProductionTaskId = _id;
  state.modalProductionTaskKey = uuidv4();
};

onMounted(async () => {
  productionTaskStore.cleanProductionTask();
  state.loader = true;
  await productionTaskStore.fetchGetProductionTaskPagination({
    page: 1
  });
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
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
