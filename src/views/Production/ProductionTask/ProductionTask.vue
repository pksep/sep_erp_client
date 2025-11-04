<template>
  <BasePage data-testid="ProductionTask-Container">
    <template #title> Производственные задания </template>
    <div data-testid="ProductionTask-ButtonContainer">
      <div
        data-testid="ProductionTask-ButtonControl-Right"
        style="width: fit-content"
      >
        <!--@todo нужно добавить :disabled пропс для YSwitch -->
        <span v-show="!state.loader"
          ><YSwitch
            @change="switchProductionOperationType"
            :items="['Все', 'Сборка', 'Металлообработка']"
            :default-item="false"
            data-testid="ProductionTask-FilterByProductTask"
          />
        </span>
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
            :selected-values="[stateTaskTable.status]"
            @change="unmountChangeStatus"
          />
          <div style="margin-top: 15px">
            <MiniLoader v-if="state.loader" />
            <TaskTable
              v-else
              data-testid="ProductionTask-TaskTable"
              show-status
              is-search
              :search-value="stateTaskTable.searchValue"
              :status="stateTaskTable.status"
              :production-operation-type="
                stateTaskTable.productionOperationType
              "
              :style="'width: 100%'"
              @change-status="changeStatus"
              @update-data="filterByProductionTask"
              @unmount-click="selectRows"
              @unmount-dbclick="dbClickRows"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearchValue"
              @unmount-paginate="unmountPaginate"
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
          :type="AccordionTypeEnum.white"
          class="accordion"
          title="Операции по металлообработке"
          data-testid="ProductionTask-MetalloworkingTOperation-Container"
        >
          <TOperationList
            v-if="
              state.tOperationMetallList.length &&
              stateTaskTable.productionOperationType !== StockOrderType.ass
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
          :type="AccordionTypeEnum.white"
          title="Операции по сборке"
          data-testid="ProductionTask-AssemblyTOperation-Container"
        >
          <TOperationList
            v-if="
              state.tOpeartionAssemblyList.length &&
              stateTaskTable.productionOperationType !== StockOrderType.metall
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
          :type="AccordionTypeEnum.white"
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
  </BasePage>
</template>

<script setup lang="ts">
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable.vue';
import { onMounted, reactive, computed, onUnmounted } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils';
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
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import useTaskTable from '@/components/ProductionTask/extensions/use-task-table';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import MiniLoader from '@/UI/MiniLoader.vue';

const router = useRouter();
const usersStore = useUsersStore();
const productionTaskStore = useProductionTaskStore();
const {
  callPagination,
  state: stateTaskTable,
  fetchProductionTask,
  clearPagination,
  unmountChangeStatus,
  unmountSearchValue,
  unmountPaginate
} = useTaskTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          if (!state.isFirstLoad) {
            state.loader = false;
          }
        }
      };
    }
  }
});

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  userPositions: [],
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
  loader: false,
  isFirstLoad: true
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
      const { operation_positions } = productionOperation;
      const unicalsUsers = new Set<number>();

      unicalUsersInPZ(operation_positions, unicalsUsers);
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

/**
 * Обрабатывает клик по switch
 * @param data
 */
const switchProductionOperationType = async (
  data: ISwitchEmitItem<number>
): Promise<void> => {
  if (state.loader) return;
  // очищаем данные
  clearPagination();
  // в завивисимости от индекса меняем тип
  if (data.index === 0) {
    stateTaskTable.productionOperationType = null;
  } else if (data.index === 1) {
    stateTaskTable.productionOperationType = StockOrderType.ass;
  } else if (data.index === 2) {
    stateTaskTable.productionOperationType = StockOrderType.metall;
  }
  state.loader = true;
  // устанавливаем блок на снятие лоадера при завершение подгрузки задач
  state.isFirstLoad = true;
  // подгружаем задачи
  await fetchProductionTask();
  //  подгружаем операции и пользователей
  await filterByProductionTask(stateTaskTable.productionOperationType);
  // снимаем лоадеры
  state.isFirstLoad = false;
  state.loader = false;
};

const filterByProductionTask = async (
  onlyType?: StockOrderType
): Promise<void> => {
  if (state.modalProductionTaskKey) return;
  state.userPositions = [];
  state.selectProductionTaskId = null;

  if (!onlyType) {
    const promises = [
      fetchTOpeartionList({
        productionOperationType: StockOrderType.ass,
        productionTaskIds: []
      }),
      fetchTOpeartionList({
        productionOperationType: StockOrderType.metall,
        productionTaskIds: []
      })
    ];

    await Promise.all(promises);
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
      const { operation_positions } = productionOperation;
      const unicalsUsers = new Set<number>();

      unicalUsersInPZ(operation_positions, unicalsUsers);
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
  router
    .push({
      name: 'create-production-task',
      params: {
        productionType: type
      }
    })
    .then(() => {
      state.modalProductionType = false;
    });
};

onMounted(async () => {
  state.loader = true;

  const assembleFetchFunc = async (): Promise<void> => {
    state.assembles = await productionTaskStore.fetchGetTaskForAllUser(
      EnumSubdivision.Assemble
    );
  };

  const metalloworkingFetchFunc = async (): Promise<void> => {
    state.metaloworkings = await productionTaskStore.fetchGetTaskForAllUser(
      EnumSubdivision.Metaloworking
    );
  };

  // Вызываем функции одновременно, чтобы не блокировать поочередный вызов
  const promises = [
    usersStore.getAllUsers({ light: true, checkedCache: false }),
    assembleFetchFunc(),
    metalloworkingFetchFunc(),
    fetchProductionTask()
  ];
  await Promise.all(promises);

  // вызываем после т.к. зависит от результатов предыдущих запросов
  await filterByProductionTask();
  state.status = StatusProductionTaskEnum.active;

  state.loader = false;
  state.isFirstLoad = false;
});

onUnmounted(() => {
  state.isFirstLoad = true;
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
