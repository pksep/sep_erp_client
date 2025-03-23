<template>
  <div data-testid="ProductionTask-Container">
    <h3 data-testid="ProductionTask-Title">Производственные задания</h3>
    <div data-testid="ProductionTask-ButtonContainer">
      <div class="btn-control" data-testid="ProductionTask-ButtonControl-Left">
        <button
          @click="$router.push('create-production-task')"
          class="btn btn-add"
          data-testid="ProductionTask-CreateButton"
        >
          Создание производственного задания
        </button>
        <div data-testid="ProductionTask-ButtonControl-Right">
          <button
            class="btn-small"
            data-testid="ProductionTask-FilterByProductTask"
            @click="filterByProductionTask"
          >
            Фильтр по действующим ПЗ
          </button>
        </div>
      </div>
    </div>

    <div
      class="content-container"
      data-testid="ProductionTask-ContentContainer"
    >
      <div
        class="task-container"
        data-testid="ProductionTask-ContentContainer-Block"
      >
        <h3 data-testid="ProductionTask-ContentContainer-H3">
          Таблица производственных заданий
        </h3>
        <TaskTable
          :items="state.getProductionTask"
          @unmount-click="selectRows"
          @unmount-dbclick="dbClickRows"
          @change-status="changeStatus"
          :show-status="true"
          data-testid="ProductionTask-TaskTable"
        />
      </div>
      <div
        class="right-container"
        data-testid="ProductionTask-TaskByUsersTableContainer"
      >
        <div
          v-if="state.tOperationMetallList.length"
          data-testid="ProductionTask-MetalloworkingTOperation-Container"
        >
          <h3 data-testid="ProductionTask-MetalloworkingTOperation-H3">
            Операции по Металлообработки
          </h3>
          <TOperationList
            :operations="state.tOperationMetallList"
            @click="
              tOperationId =>
                openTaskByTOperation(tOperationId, StockOrderType.metall)
            "
            data-testid="ProductionTask-Metalloworking-TOperationList"
          />
        </div>

        <div
          v-if="state.tOpeartionAssemblyList.length"
          data-testid="ProductionTask-AssemblyTOperation-Container"
        >
          <h3 data-testid="ProductionTask-AssemblyTOperation-H3">
            Операции по Сборке
          </h3>
          <TOperationList
            :operations="state.tOpeartionAssemblyList"
            @click="
              tOperationId =>
                openTaskByTOperation(tOperationId, StockOrderType.ass)
            "
            data-testid="ProductionTask-Assembly-TOperationList"
          />
        </div>
        <div data-testid="ProductionTask-Empl-Container">
          <h3 data-testid="ProductionTask-Empl-Container-H3">Исполнители</h3>
          <TaskByUsersTable
            :production-task-id="state.selectProductionTaskId"
            :user-positions="state.userPositions"
            :key="state.userPositionTableKey"
            data-testid="ProductionTask-TaskByUsersTable"
          />
        </div>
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
import {
  ModelProductionTask,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { GetTOperationsListDto } from '@/stores/interfaces/production-task';
import TOperationList from '@/views/Production/ProductionTask/TOpearationList';
import { useRouter } from 'vue-router';

const router = useRouter();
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
  modalProductionTaskKey: null,

  tOperationMetallList: [],
  tOpeartionAssemblyList: []
});

const selectRows = async (item: ModelProductionTask): Promise<void> => {
  const { production_operation_pos } = item;
  state.userPositions = [];
  state.selectProductionTaskId = item.id;

  // В одной позиции может быть 1 и тот же пользователь, поэтому в 1 позиции он должен быть уникальным
  for (const productionOperation of production_operation_pos) {
    const { operationPositions } = productionOperation;
    const unicalsUsers = new Set();

    unicalUsersInPZ(operationPositions, unicalsUsers);
  }

  state.loader = true;
  await fetchTOpeartionList(
    {
      productionOperationType: item.working_type,
      productionTaskIds: [item.id]
    },
    true
  );
  state.loader = false;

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

const fetchTOpeartionList = async (
  data: GetTOperationsListDto,
  isClear = false
): Promise<void> => {
  try {
    if (isClear) {
      state.tOpeartionAssemblyList = [];
      state.tOperationMetallList = [];
    }

    if (data.productionOperationType === StockOrderType.ass) {
      state.tOpeartionAssemblyList =
        await productionTaskStore.fetchTOpeartionList(data);
    } else if (data.productionOperationType === StockOrderType.metall) {
      state.tOperationMetallList =
        await productionTaskStore.fetchTOpeartionList(data);
    }
  } catch (error) {
    console.error(error);
  }
};

const filterByProductionTask = async (): Promise<void> => {
  state.loader = true;
  state.userPositions = [];
  state.selectProductionTaskId = null;

  await fetchTOpeartionList({ productionOperationType: StockOrderType.ass });
  await fetchTOpeartionList({ productionOperationType: StockOrderType.metall });

  for (const item of state.getProductionTask) {
    const { production_operation_pos } = item;

    for (const productionOperation of production_operation_pos) {
      const { operationPositions } = productionOperation;
      const unicalsUsers = new Set();

      unicalUsersInPZ(operationPositions, unicalsUsers);
    }
  }
  state.loader = false;
};

const openTaskByTOperation = (
  tOperationId: number,
  type: StockOrderType
): void => {
  router.push({
    path: 'task-by-toperation',
    query: {
      ...(state.selectProductionTaskId && {
        productionTaskIds: state.selectProductionTaskId
      }),
      productionOperationType: type,
      tOperationId
    }
  });
};

const unicalUsersInPZ = (operationPositions, unicalsUsers): void => {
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
};

onMounted(async () => {
  productionTaskStore.cleanProductionTask();

  await productionTaskStore.fetchGetProductionTaskPagination({
    page: 1
  });
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });

  await filterByProductionTask();

  state.loader = false;
});
</script>

<style scoped>
.btn-control {
  height: auto;
  justify-content: space-between;
}

.btn-control > button {
  margin-top: 0px;
}

.content-container {
  display: flex;
  height: fit-content;
  justify-content: space-between;
  width: 100%;
}
.content-container > .task-container {
  width: 50%;
}
.right-container {
  width: 48%;
}
</style>
