<template>
  <BasePage
    data-testid="ProductionTask-Container"
    data-tour-id="ProductionTask-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Производственные задания </template>
    <div data-testid="ProductionTask-ButtonContainer">
      <div
        data-testid="ProductionTask-ButtonControl-Right"
        style="width: fit-content"
      >
        <YSwitch
          data-testid="ProductionTask-FilterByProductTask"
          data-tour-id="ProductionTask-TypeSwitch"
          :default-value="selecteSwitchLabel"
          :disabled="stateTaskTable.isFetching"
          :items="types"
          @change="switchProductionOperationType"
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
          <h3
            data-testid="ProductionTask-ContentContainer-H3"
            data-tour-id="ProductionTask-TableTitle"
          >
            Таблица по производственным заданиям
          </h3>

          <FilterStatus
            data-tour-id="ProductionTask-StatusFilter"
            style="margin-top: 15px"
            :selected-values="[stateTaskTable.status]"
            @change="unmountChangeStatus"
          />

          <div style="margin-top: 15px">
            <TaskTable
              data-testid="ProductionTask-TaskTable"
              is-search
              show-status
              :is-error-fetch="stateTaskTable.isErrorFetch"
              :is-loading="isTaskTableLoading"
              :is-paginating="isTaskTablePaginating"
              :production-operation-type="
                stateTaskTable.productionOperationType
              "
              :production-task-count="stateTaskTable.count"
              :production-tasks="stateTaskTable.items"
              :search-value="stateTaskTable.searchValue"
              :status="stateTaskTable.status"
              :style="'width: 100%'"
              @change-ban="banProductionTask"
              @reorder-subtasks="reorderSubtasks"
              @unmount-click="selectRows"
              @unmount-dbclick="dbClickRows"
              @unmount-paginate="unmountPaginate"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearchValue"
              @update-data="filterByProductionTask"
            />
          </div>
        </div>

        <div data-testid="ProductionTask-ButtonControl-Right">
          <YButton
            v-permission-disabled="{
              resource: 'production.tasks',
              action: 'create'
            }"
            data-testid="ProductionTask-CreateButton"
            data-tour-id="ProductionTask-CreateButton"
            size="small"
            style="margin-left: auto; margin-top: 15px"
            :disabled="!ModalSelectProductionType"
            @click="toGoCreateProductionPage"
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
          class="accordion"
          data-testid="ProductionTask-MetalloworkingTOperation-Container"
          data-tour-id="ProductionTask-Accordion-Metal"
          title="Операции по металлообработке"
          :open="state.isOpenMetalloworkingOperation"
          :type="AccordionTypeEnum.white"
          @unmount-toggle="unmountToggleMetalloworkingOperation"
        >
          <TOperationList
            v-if="stateTaskTable.productionOperationType !== StockOrderType.ass"
            data-testid="ProductionTask-Metalloworking-TOperationList"
            :is-loading="state.isLoadingTypeOperationList"
            :operations="state.tOperationMetallList"
            :production-type="StockOrderType.metall"
            :select-production-task-id="state.selectProductionTaskId"
          />
        </Accordion>

        <Accordion
          class="accordion"
          data-testid="ProductionTask-AssemblyTOperation-Container"
          data-tour-id="ProductionTask-Accordion-Assembly"
          title="Операции по сборке"
          :open="state.isOpenAssemblyOperation"
          :type="AccordionTypeEnum.white"
          @unmount-toggle="unmountToggleAssemblyOperation"
        >
          <TOperationList
            v-if="
              stateTaskTable.productionOperationType !== StockOrderType.metall
            "
            data-testid="ProductionTask-Assembly-TOperationList"
            :is-loading="state.isLoadingTypeOperationList"
            :operations="state.tOpeartionAssemblyList"
            :production-type="StockOrderType.ass"
            :select-production-task-id="state.selectProductionTaskId"
          />
        </Accordion>

        <Accordion
          class="accordion"
          data-testid="ProductionTask-Empl-Container"
          data-tour-id="ProductionTask-Accordion-Executors"
          title="Исполнители"
          :open="state.isOpenUsers"
          :type="AccordionTypeEnum.white"
          @unmount-toggle="unmountToggleUsers"
        >
          <TaskByUsersTable
            data-testid="ProductionTask-TaskByUsersTable"
            :is-error-fetch="state.isErrorFetchUsers"
            :is-loading="state.isLoadingUsers"
            :production-task-id="state.selectProductionTaskId"
            :user-positions="state.userPositions"
            @unmount-refresh="fetchUsersTableData"
          />
        </Accordion>
      </div>

      <ModalOneProductionTaskNew
        :id="state.selectProductionTaskId"
        :open="state.isShowProductionModal"
        @unmont-delete-last-position="unmountDeleteLastPosition"
        @unmount-change-date="unmountChangeDate"
        @unmount-close="unmountCloseModal"
        @unmount-updated="unmountRefresh"
      />

      <ModalSelectProductionType
        :data-testid="`ProductionTask-ModalSelectProductionType`"
        :open="state.modalProductionType"
        @click="selectedProductionType"
        @close="state.modalProductionType = false"
      />
    </div>
  </BasePage>
</template>

<script setup lang="ts">
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import {
  onMounted,
  reactive,
  computed,
  watch,
  defineAsyncComponent
} from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils/helpers/show-message';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import {
  EnumSubdivision,
  GetTOperationsListDtoZodType,
  ModelProductionTask,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';
import TOperationList from '@/views/Production/ProductionTask/TOpearationList.vue';
import { useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import FilterStatus from '@/views/Production/ProductionTask/FilterStatus.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import useTaskTable from '@/components/ProductionTask/extensions/use-task-table';
import { useTour } from '@/extensions/use-tour';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import { useOnboardingStore } from '@/stores/onboarding';
import { productionTaskTour } from './production-task.tour';
import useFilters from '@/extensions/filters/use-filter';
import { setQueryString } from '@/extensions/filters/query-filter-utils';
import useProductionTaskApi from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import type { ProductionTaskSubtaskOrderChangeZodType } from '@pksep/zod-shared';

const ModalSelectProductionType = defineAsyncComponent(
  () =>
    import('@/views/Production/ProductionTask/ModalSelectProductionType.vue')
);

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const TaskByUsersTable = defineAsyncComponent(
  () => import('@/views/Production/ProductionTask/TaskByUsersTable.vue')
);

const { setQueries } = useFilters();

const router = useRouter();
const onboardingStore = useOnboardingStore();
const { startThisTour } = useTour('production-task-tour', productionTaskTour);

const props = defineProps<{
  type?: StockOrderType;
  status?: StatusProductionTaskEnum;
  q?: string;
}>();

const usersStore = useUsersStore();
const productionTaskStore = useProductionTaskStore();
const { fetchReorderProductionSubtasks } = useProductionTaskApi();
const {
  callPagination,
  state: stateTaskTable,
  fetchProductionTask,
  clearPagination,
  unmountChangeStatus,
  unmountSearchValue,
  unmountPaginate,
  unmountRefresh,
  deleteItem,
  types,
  handleSwitch,
  selecteSwitchLabel
} = useTaskTable({
  filters: {
    type: props.type,
    status: props.status,
    searchString: props.q
  }
});

const state = reactive({
  getProductionTask: computed(() => stateTaskTable.items),
  userPositions: [],
  getUsers: computed(() => {
    return usersStore.getUsers;
  }),

  selectProductionTaskId: null,
  selectedProductionItem: null,
  modalProductionTaskKey: null,
  tOperationMetallList: [],
  tOpeartionAssemblyList: [],
  status: null,
  modalProductionType: false,
  isShowProductionModal: false,

  metaloworkings: [],
  assembles: [],
  isOpenMetalloworkingOperation: false,
  isOpenAssemblyOperation: false,
  isOpenUsers: false,
  isLoadingUsers: false,
  isErrorFetchUsers: false,
  isLoadingTypeOperationList: false
});

/**
 * Определяет загрузку первой страницы таблицы производственных заданий
 */
const isTaskTableLoading = computed((): boolean => {
  // Первая страница и полная перезагрузка показывают skeleton вместо строк.
  return stateTaskTable.isFetching && stateTaskTable.page === 0;
});

/**
 * Определяет загрузку следующей страницы таблицы производственных заданий
 */
const isTaskTablePaginating = computed((): boolean => {
  // Пагинационный skeleton добавляется под уже загруженными строками.
  return stateTaskTable.isFetching && stateTaskTable.page > 0;
});

/**
 * Закрывает модальное окно производственного задания
 */
const unmountCloseModal = (): void => {
  state.isShowProductionModal = false;
};

/**
 * Обновляет дату выполнения выбранного задания в store и локальном состоянии таблицы
 * @param date - новая дата выполнения
 */
const unmountChangeDate = (date: Date): void => {
  productionTaskStore.setDueDateProductionTask(
    state.selectProductionTaskId,
    date
  );

  const task = stateTaskTable.items.find(
    task => task.id === state.selectProductionTaskId
  );

  if (task) task.due_data = date;
};

const unmountDeleteLastPosition = (): void => {
  unmountCloseModal();

  deleteItem(state.selectProductionTaskId);
};

/**
 * Переключает раскрытие блока операций по металлообработке
 * @param isOpen - новое состояние блока
 */
const unmountToggleMetalloworkingOperation = (isOpen: boolean): void => {
  state.isOpenMetalloworkingOperation = isOpen;
};

/**
 * Переключает раскрытие блока операций по сборке
 * @param isOpen - новое состояние блока
 */
const unmountToggleAssemblyOperation = (isOpen: boolean): void => {
  state.isOpenAssemblyOperation = isOpen;
};

/**
 * Переключает раскрытие блока исполнителей
 * @param isOpen - новое состояние блока
 */
const unmountToggleUsers = (isOpen: boolean): void => {
  state.isOpenUsers = isOpen;
};

/**
 * Обрабатывает выбор строки производственного задания
 * @param item - выбранное производственное задание
 */
const selectRows = async (item?: ModelProductionTask): Promise<void> => {
  const productionOperationPos = item?.production_operation_pos;
  state.userPositions = [];
  state.selectProductionTaskId = item?.id;
  state.selectedProductionItem = item;

  // id Сборок и Металлообработок в ПЗ
  const assIds = item?.ass.map(ass => ass.id) || [];
  const metallIds = item?.metall.map(metall => metall.id) || [];
  // В одной позиции может быть 1 и тот же пользователь, поэтому в 1 позиции он должен быть уникальным
  if (productionOperationPos) {
    for (const productionOperation of productionOperationPos) {
      // Если в выбранной пз нет сборки или металлообработки, то пропускаем
      if (
        !assIds.includes(productionOperation.ass_id) &&
        !metallIds.includes(productionOperation.metall_id)
      )
        continue;

      const { operation_positions: operationPos } = productionOperation;
      const unicalsUsers = new Set<number>();

      unicalUsersInPZ(operationPos, unicalsUsers);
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
    setExecuters();
  }
};

/**
 * Переводит производственное задание в архив и обновляет локальную строку таблицы
 * @param item - данные строки с id производственного задания
 */
const banProductionTask = async (item: any): Promise<void> => {
  if (item?.id) {
    try {
      // Backend отличает ручную попытку от автоматического завершения семьи.
      await productionTaskStore.fetchBanProductionTask(item.id);
      const task = stateTaskTable.items.find(task => task.id === item.id);

      if (task) task.ban = true;
    } catch (error) {
      if (isClientError(error)) {
        // Сервер отклонил архивацию: возвращаем строке канонический активный статус.
        const task = stateTaskTable.items.find(task => task.id === item.id);
        if (task) task.ban = false;

        showMessage('', error.message, 'w');
        return;
      }

      throw error;
    }
  }
};

/**
 * Сохраняет новый приоритет детей и переставляет только строки этой семьи.
 * @param change - корневое ПЗ и полный порядок его активных детей
 */
const reorderSubtasks = async (
  change: ProductionTaskSubtaskOrderChangeZodType
): Promise<void> => {
  try {
    // Сервер пересчитывает plan_ready_time после фиксации нового порядка.
    await fetchReorderProductionSubtasks(change.parentProductionTaskId, {
      childProductionTaskIds: change.childProductionTaskIds
    });

    const orderById = new Map(
      change.childProductionTaskIds.map((id, index) => [id, index])
    );
    const childIndexes: number[] = [];
    const children = stateTaskTable.items
      .filter(
        task => task.parent_production_task_id === change.parentProductionTaskId
      )
      .sort(
        (left, right) =>
          Number(orderById.get(left.id)) - Number(orderById.get(right.id))
      );

    stateTaskTable.items.forEach((task, index) => {
      if (task.parent_production_task_id === change.parentProductionTaskId)
        childIndexes.push(index);
    });

    // Индексы корня и соседних семейств не меняются.
    childIndexes.forEach((itemIndex, orderIndex) => {
      const child = children[orderIndex];

      if (!child) return;
      child.subtask_order = orderIndex;
      stateTaskTable.items[itemIndex] = child;
    });
    showMessage('', 'Порядок декомпозированных ПЗ сохранён', 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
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

    state.isLoadingTypeOperationList = true;
    if (
      data.productionOperationType === StockOrderType.ass &&
      state.isOpenAssemblyOperation
    ) {
      state.tOpeartionAssemblyList =
        await productionTaskStore.fetchTOpeartionList(data);
    } else if (
      data.productionOperationType === StockOrderType.metall &&
      state.isOpenMetalloworkingOperation
    ) {
      state.tOperationMetallList =
        await productionTaskStore.fetchTOpeartionList(data);
    }
  } catch (error) {
    console.error(error);
  } finally {
    state.isLoadingTypeOperationList = false;
  }
};

/**
 * Обрабатывает клик по switch
 * @param data
 */
const switchProductionOperationType = async (
  data: ISwitchEmitItem<StockOrderType>
): Promise<void> => {
  if (stateTaskTable.isFetching) return;
  // Возвращаемся к первой странице, сохраняя строки до успешного ответа.
  stateTaskTable.page = 0;
  // в завивисимости от индекса меняем тип
  stateTaskTable.productionOperationType = handleSwitch(data);

  setQueries({
    type: setQueryString(stateTaskTable.productionOperationType)
  });
  // подгружаем задачи
  await fetchProductionTask();
  //  подгружаем операции и пользователей
  await filterByProductionTask(stateTaskTable.productionOperationType);
};

const filterByProductionTask = async (
  onlyType?: StockOrderType
): Promise<void> => {
  if (state.modalProductionTaskKey) return;

  if (!onlyType) {
    const promises = [
      fetchTOpeartionList({
        productionOperationType: StockOrderType.ass,
        productionTaskIds: [state.selectProductionTaskId]
      }),
      fetchTOpeartionList({
        productionOperationType: StockOrderType.metall,
        productionTaskIds: [state.selectProductionTaskId]
      })
    ];

    await Promise.all(promises);
  } else if (onlyType === StockOrderType.ass) {
    await fetchTOpeartionList({
      productionOperationType: StockOrderType.ass,
      productionTaskIds: [state.selectProductionTaskId]
    });
  } else if (onlyType === StockOrderType.metall) {
    await fetchTOpeartionList({
      productionOperationType: StockOrderType.metall,
      productionTaskIds: [state.selectProductionTaskId]
    });
  }
};

const setExecuters = (): void => {
  state.userPositions = [];

  const items = state.selectedProductionItem
    ? [state.selectedProductionItem]
    : state.getProductionTask;

  for (const item of items) {
    const productionOprationPositions = item?.production_operation_pos;

    if (productionOprationPositions) {
      for (const productionOperation of productionOprationPositions) {
        const { operation_positions: operationPos } = productionOperation;

        const unicalsUsers = new Set<number>();

        unicalUsersInPZ(operationPos, unicalsUsers);
      }
    }
  }
};

const unicalUsersInPZ = (
  operationPositions: any[],
  unicalsUsers: Set<number>
): void => {
  operationPositions.forEach(operation => unicalsUsers.add(operation.user_id));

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

const fetchUsers = async (): Promise<void> => {
  if (state.isOpenUsers)
    await usersStore.getAllUsers({ light: true, checkedCache: false });
};

const fetchOrders = async (): Promise<void> => {
  const assembleFetchFunc = async (): Promise<void> => {
    if (state.isOpenUsers)
      state.assembles = await productionTaskStore.fetchGetTaskForAllUser(
        EnumSubdivision.Assemble
      );
  };

  const metalloworkingFetchFunc = async (): Promise<void> => {
    if (state.isOpenUsers)
      state.metaloworkings = await productionTaskStore.fetchGetTaskForAllUser(
        EnumSubdivision.Metaloworking
      );
  };

  await Promise.all([assembleFetchFunc(), metalloworkingFetchFunc()]);
};

/**
 * Загружает данные таблицы исполнителей с отдельным состоянием ошибки.
 */
const fetchUsersTableData = async (): Promise<void> => {
  // Скрываем предыдущую ошибку только таблицы исполнителей.
  state.isErrorFetchUsers = false;

  // Включаем skeleton таблицы исполнителей на время запроса.
  state.isLoadingUsers = true;

  try {
    // Загружаем занятость и пользователей для построения строк таблицы.
    await fetchOrders();
    await fetchUsers();
    setExecuters();
  } catch (error) {
    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (isAbortError(error)) return;

    // Показываем штатное уведомление и сохраняем данные остальных таблиц.
    showMessage('', 'Не удалось загрузить исполнителей', 'e');
    state.isErrorFetchUsers = true;
  } finally {
    // Снимаем skeleton независимо от результата загрузки.
    state.isLoadingUsers = false;
  }
};

watch(
  () => state.isOpenUsers,
  async () => {
    if (state.isOpenUsers) {
      // Первая загрузка использует тот же обработчик, что и кнопка обновления.
      await fetchUsersTableData();
    }
  },
  {
    once: true
  }
);

watch(
  () => state.isOpenAssemblyOperation,
  () => {
    filterByProductionTask(StockOrderType.ass);
  },
  {
    once: true
  }
);

watch(
  () => state.isOpenMetalloworkingOperation,
  () => {
    filterByProductionTask(StockOrderType.metall);
  },
  {
    once: true
  }
);

const init = async (): Promise<void> => {
  state.status = StatusProductionTaskEnum.active;

  // Вызываем функции одновременно, чтобы не блокировать поочередный вызов
  const promises = [fetchProductionTask(), filterByProductionTask()];
  await Promise.all(promises);
  onboardingStore.registerTour('production-task-tour', productionTaskTour);
};

onMounted(async () => {
  clearPagination();
  init();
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
  height: calc(100vh - 220px);
  overflow-y: auto;
}

.task-container {
  background-color: var(--surface-overlay);
  border-radius: 5px;
  padding: 15px;
  overflow: hidden;
  height: calc(100vh - 275px);

  h3 {
    font-size: 18px;
    margin: 0;
  }
}

.accordion {
  background-color: var(--surface-overlay);
  border-radius: 5px;
  margin-bottom: 15px;

  &:last-child {
    margin-bottom: 0;
  }
}

:deep(.accordion__summary h3) {
  font-weight: 400;
  color: var(--text-primary);
}
</style>
