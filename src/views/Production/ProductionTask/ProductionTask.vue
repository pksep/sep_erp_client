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
            Таблица по производственным заданиям
          </h3>

          <FilterStatus
            style="margin-top: 15px"
            @change="newStatus => (state.status = newStatus)"
          />
          <div style="margin-top: 15px">
            <TaskTable
              data-testid="ProductionTask-TaskTable"
              :status="state.status"
              :production-operation-type="state.productionType"
              :show-status="state.status !== StatusProductionTaskEnum.archive"
              :style="'width: 100%'"
              @unmount-click="selectRows"
              @unmount-dbclick="dbClickRows"
              @change-status="changeStatus"
              @update-data="filterByProductionTask"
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
        <Accordion
          open
          type="white"
          class="accordion"
          title="Операции по металлообработке"
          data-testid="ProductionTask-MetalloworkingTOperation-Container"
        >
          <TOperationList
            v-if="
              state.tOperationMetallList.length &&
              state.productionType !== StockOrderType.ass
            "
            :operations="state.tOperationMetallList"
            :production-type="StockOrderType.metall"
            :select-production-task-id="state.selectProductionTaskId"
            data-testid="ProductionTask-Metalloworking-TOperationList"
          />
        </Accordion>
        <Accordion
          open
          class="accordion"
          type="white"
          title="Операции по сборке"
          data-testid="ProductionTask-AssemblyTOperation-Container"
        >
          <TOperationList
            v-if="
              state.tOpeartionAssemblyList.length &&
              state.productionType !== StockOrderType.metall
            "
            :operations="state.tOpeartionAssemblyList"
            :production-type="StockOrderType.ass"
            :select-production-task-id="state.selectProductionTaskId"
            data-testid="ProductionTask-Assembly-TOperationList"
          />
        </Accordion>
        <Accordion
          open
          class="accordion"
          type="white"
          title="Исполнители"
          data-testid="ProductionTask-Empl-Container"
        >
          <TaskByUsersTable
            :production-task-id="state.selectProductionTaskId"
            :user-positions="state.userPositions"
            data-testid="ProductionTask-TaskByUsersTable"
          />
        </Accordion>
      </div>
      <ModalOneProductionTask
        :production-task-id="state.selectProductionTaskId"
        v-if="state.selectProductionTaskId && state.modalProductionTaskKey"
        :key="state.modalProductionTaskKey"
        @unmount="state.modalProductionTaskKey = null"
        :data-testid="`ProductionTask-ModalOneProductionTask${state.selectProductionTaskId}`"
      />

      <ModalOneProductionTaskNew
        :id="state.selectProductionTaskId"
        :open="state.isShowProductionModal"
        @unmount-close="unmountCloseModal"
        @unmount-change-date="unmountChangeDate"
      />

      <ModalSelectProductionType
        v-if="state.modalProductionType"
        :data-testid="`ProductionTask-ModalSelectProductionType`"
        @click="selectedProductionType"
        @close="state.modalProductionType = false"
      />
    </div>
    <Loader v-if="state.loader" />
  </BasePage>
</template>

<script setup lang="ts">
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable.vue';
import { onMounted, reactive, computed } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils';
import ModalOneProductionTask from '@/views/Production/ProductionTask/ModalOneProductionTask.vue';
import {
  EnumSubdivision,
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
import Accordion from '@/UI/Accordion/Accordion.vue';
import Loader from '@/UI/Loader.vue';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';

const router = useRouter();
const usersStore = useUsersStore();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  userPositions: [],
  productionType: null,
  getUsers: computed(() => {
    return usersStore.getUsers;
  }),

  selectProductionTaskId: null,
  modalProductionTaskKey: null,
  tOperationMetallList: [],
  tOpeartionAssemblyList: [],
  status: null,
  modalProductionType: false,
  isShowProductionModal: false,

  metaloworkings: [],
  assembles: [],
  loader: false
});

const unmountCloseModal = (): void => {
  state.isShowProductionModal = false;
};

const unmountChangeDate = (date: Date): void => {
  productionTaskStore.setDueDateProductionTask(
    state.selectProductionTaskId,
    date
  );
};

const selectRows = async (item?: ModelProductionTask): Promise<void> => {
  const productionOperationPos = item?.production_operation_pos;
  state.userPositions = [];
  state.selectProductionTaskId = item?.id;

  // В одной позиции может быть 1 и тот же пользователь, поэтому в 1 позиции он должен быть уникальным
  if (productionOperationPos) {
    for (const productionOperation of productionOperationPos) {
      const { operationPositions } = productionOperation;
      const unicalsUsers = new Set<number>();

      unicalUsersInPZ(operationPositions, unicalsUsers);
    }

    await fetchTOpeartionList(
      {
        productionOperationType: item.working_type,
        productionTaskIds: [item.id]
      },
      true
    );
  } else {
    await filterByProductionTask();
  }
};

const changeStatus = async (item: any): Promise<void> => {
  if (item?.id) {
    await productionTaskStore.fetchUpdateStatusProductionTask({
      productionTaskId: item.id,
      status: item.status
    });
  }
};

const dbClickRows = (item: any): void => {
  const { id: _id } = item;
  if (!_id) return showMessage('', 'Произошла ошибка', 'w');

  state.selectProductionTaskId = _id;

  state.isShowProductionModal = true;

  // state.modalProductionTaskKey = uuidv4();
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
  if (state.modalProductionTaskKey) return;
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
      const requiredTime =
        [...state.assembles, ...state.metaloworkings].find(
          item => item.userId === userId
        )?.employment?.executionTime || 0;
      if (userFullInformation) {
        state.userPositions.push({
          ...userFullInformation,
          positionLength: 1,
          requiredTime
        });
      }
    } else findUser.positionLength++;
  }

  state.userPositions.sort((a, b) => a.login.localeCompare(b.login));
};

const toGoCreateProductionPage = () => {
  state.modalProductionType = true;
};

const selectedProductionType = (type: StockOrderType) => {
  state.modalProductionType = false;
  router.push({
    name: 'create-production-task',
    params: {
      productionType: type
    }
  });
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCache: false });
  state.assembles = await productionTaskStore.fetchGetTaskForAllUser(
    EnumSubdivision.Assemble
  );
  state.metaloworkings = await productionTaskStore.fetchGetTaskForAllUser(
    EnumSubdivision.Metaloworking
  );
  state.status = StatusProductionTaskEnum.active;

  state.loader = false;
});
</script>

<style scoped>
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

.right-container {
  height: calc(100vh - 215px);
  overflow-y: auto;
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

.accordion {
  background-color: var(--white);
  border-radius: 5px;
  margin-bottom: 15px;

  &:last-child {
    margin-bottom: 0;
  }
}

:deep(.accordion__summary h3) {
  font-weight: 400;
  color: var(--black);
}

:deep(.accordion__summary__button) {
  background-color: var(--blue15) !important;
}
</style>
