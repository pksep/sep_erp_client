<template>
  <BasePage data-testid="ProductionTask-Container">
    <template #title> Производственные задания </template>
    <div data-testid="ProductionTask-ButtonContainer">
      <div
        data-testid="ProductionTask-ButtonControl-Right"
        style="width: fit-content"
      >
        <YSwitch
          @change="switchProductionOperationType"
          :items="['Все', 'Сборка', 'Металлообработка']"
          :default_item="false"
          data-testid="ProductionTask-FilterByProductTask"
        />
      </div>
    </div>

    <div
      class="content-container"
      data-testid="ProductionTask-ContentContainer"
    >
      <div
        class="left-container"
        data-testid="ProductionTask-ContentContainer-Block"
      >
        <div class="task-container">
          <h3 data-testid="ProductionTask-ContentContainer-H3">
            Таблица производственных заданий
          </h3>

          <FilterStatus
            style="margin-top: 15px"
            @change="newStatus => (state.status = newStatus)"
          />
          <div style="margin-top: 15px">
            <TaskTable
              @unmount-click="selectRows"
              @unmount-dbclick="dbClickRows"
              @change-status="changeStatus"
              @update-data="filterByProductionTask"
              :status="state.status"
              :production-operation-type="state.productionType"
              :show-status="true"
              style="width: 100%"
              data-testid="ProductionTask-TaskTable"
            />
          </div>
        </div>

        <div data-testid="ProductionTask-ButtonControl-Right">
          <YButton
            @click="toGoCreateProductionPage"
            size="small"
            data-testid="ProductionTask-CreateButton"
            style="margin-left: auto; margin-top: 15px"
          >
            Создание ПЗ
          </YButton>
        </div>
      </div>
      <div
        class="right-container"
        data-testid="ProductionTask-TaskByUsersTableContainer"
      >
        <div
          v-if="
            state.tOperationMetallList.length &&
            state.productionType !== StockOrderType.ass
          "
          data-testid="ProductionTask-MetalloworkingTOperation-Container"
        >
          <h3 data-testid="ProductionTask-MetalloworkingTOperation-H3">
            Операции по Металлообработки
          </h3>
          <TOperationList
            :operations="state.tOperationMetallList"
            :production-type="StockOrderType.metall"
            :select-production-task-id="state.selectProductionTaskId"
            data-testid="ProductionTask-Metalloworking-TOperationList"
          />
        </div>

        <div
          v-if="
            state.tOpeartionAssemblyList.length &&
            state.productionType !== StockOrderType.metall
          "
          data-testid="ProductionTask-AssemblyTOperation-Container"
        >
          <h3 data-testid="ProductionTask-AssemblyTOperation-H3">
            Операции по Сборке
          </h3>
          <TOperationList
            :operations="state.tOpeartionAssemblyList"
            :production-type="StockOrderType.ass"
            :select-production-task-id="state.selectProductionTaskId"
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

      <ModalSelectProductionType
        :key="state.keyModalProductionType"
        v-if="state.keyModalProductionType"
        @click="selectedProductionType"
        :data-testid="`ProductionTask-ModalSelectProductionType`"
      />
    </div>
  </BasePage>
  <Loader v-if="state.loader" data-testid="ProductionTask-Loader" />
</template>

<script setup lang="ts">
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable.vue';
import { onMounted, reactive, computed } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils';
import { v4 as uuidv4 } from 'uuid';
import ModalOneProductionTask from '@/views/Production/ProductionTask/ModalOneProductionTask.vue';
import random from 'lodash';
import {
  GetTOperationsListDtoZodType,
  ModelProductionTask,
  StatusProductionTaskEnum,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import TOperationList from '@/views/Production/ProductionTask/TOpearationList.vue';
import { useRouter } from 'vue-router';
import ModalSelectProductionType from '@/views/Production/ProductionTask/ModalSelectProductionType.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import FilterStatus from '@/views/Production/ProductionTask/FilterStatus.vue';

const router = useRouter();
const usersStore = useUsersStore();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  userPositions: [],
  productionType: null,
  userPositionTableKey: null,
  getUsers: computed(() => {
    return usersStore.getUsers;
  }),

  loader: false,

  selectProductionTaskId: null,
  modalProductionTaskKey: null,

  tOperationMetallList: [],
  tOpeartionAssemblyList: [],

  status: null,

  keyModalProductionType: null
});

const selectRows = async (item: ModelProductionTask): Promise<void> => {
  const { production_operation_pos } = item;
  state.userPositions = [];
  state.selectProductionTaskId = item.id;

  // В одной позиции может быть 1 и тот же пользователь, поэтому в 1 позиции он должен быть уникальным
  for (const productionOperation of production_operation_pos) {
    const { operationPositions } = productionOperation;
    const unicalsUsers = new Set<number>();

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
  data: GetTOperationsListDtoZodType,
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

const switchProductionOperationType = async ({ index }): Promise<void> => {
  if (index === 0) {
    state.productionType = null;
    await filterByProductionTask();
  } else if (index === 1) {
    state.productionType = StockOrderType.ass;
    await filterByProductionTask(StockOrderType.ass);
  } else if (index === 2) {
    state.productionType = StockOrderType.metall;
    await filterByProductionTask(StockOrderType.metall);
  }
};

const filterByProductionTask = async (
  onlyType?: StockOrderType
): Promise<void> => {
  state.loader = true;
  state.userPositions = [];
  state.selectProductionTaskId = null;

  if (!onlyType) {
    await fetchTOpeartionList({
      productionOperationType: StockOrderType.ass,
      productionTaskIds: []
    });
    await fetchTOpeartionList({
      productionOperationType: StockOrderType.metall,
      productionTaskIds: []
    });
  } else if (onlyType === StockOrderType.ass) {
    await fetchTOpeartionList({
      productionOperationType: StockOrderType.ass,
      productionTaskIds: []
    });
  } else if (onlyType === StockOrderType.metall) {
    await fetchTOpeartionList({
      productionOperationType: StockOrderType.metall,
      productionTaskIds: []
    });
  }

  for (const item of state.getProductionTask) {
    const { production_operation_pos } = item;

    for (const productionOperation of production_operation_pos) {
      const { operationPositions } = productionOperation;
      const unicalsUsers = new Set<number>();

      unicalUsersInPZ(operationPositions, unicalsUsers);
    }
  }
  state.loader = false;
};

const unicalUsersInPZ = (
  operationPositions: any[],
  unicalsUsers: Set<number>
): void => {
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

const toGoCreateProductionPage = () => {
  state.keyModalProductionType = random(1, 999);
};

const selectedProductionType = (type: StockOrderType) => {
  router.push({
    path: `/create-production-task/${type}`
  });
};

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checkedCache: false });
  state.status = StatusProductionTaskEnum.active;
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
  gap: 15px;
  margin-top: 15px;
}

.left-container,
.right-container {
  width: 50%;
}

.task-container {
  background-color: var(--white);
  border-radius: 5px;
  padding: 15px;
  overflow: hidden;
  height: calc(100vh - 270px);

  h3 {
    font-size: 18px;
    margin: 0;
  }
}
</style>
