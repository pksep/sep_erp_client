<template>
  <BasePage data-testid="CreateProductionTask-Container">
    <template #default>
      <Loader v-if="state.loader" data-testid="CreateProductionTask-Loader" />
      <PageSteps
        ref="stepsRef"
        :class="{ 'in-modal': state.inModal }"
        :disabled-next="!state.selectedPositionPO.length"
        :translate-x="state.inModal ? -20 : state.isCollapsedMenu ? 40 : 220"
      >
        <template #1>
          <h3
            v-if="!state.inModal"
            class="create-production-task__title"
            style="padding-block: 10px 15px"
          >
            Создание производственного задания
          </h3>
          <h3 v-else class="create-production-task__title-modal">
            Выбрать позиции для ПЗ
          </h3>
          <div class="create-production-task">
            <h3
              v-if="!state.inModal"
              class="create-production-task__title"
              data-testid="CreateProductionTask-title"
            >
              Формирование списка сборок/деталей
            </h3>
            <div class="header-block">
              <HeadFilter
                data-testid="CreateProductionTask-HeadFilter"
                :type="state.productionOperationType"
                @unmount="unmountRefreshFilter"
                @unmount-open-order-filter="unmountOpenOrderFilter"
              />
            </div>
            <div
              class="create-production-task__content"
              data-testid="CreateProductionTask-Content"
              :style="state.openOrderFilter ? { marginLeft: '390px' } : {}"
            >
              <YSwitch
                class="create-production-task__switch"
                :items="['Все', 'Дефициты']"
                @change="handleSwitch"
              />
              <div class="create-production-task__table">
                <CommonTable
                  :data-testid="`CreateProductionTask-CommonTable-${state.productionOperationType}`"
                  :items="
                    state.items.filter(
                      item =>
                        !state.selectedPositionPO.some(
                          selectedItem => selectedItem.id === item.id
                        )
                    )
                  "
                  :type-working="state.productionOperationType"
                  @scroll="callPagination"
                  @unmount-change-position="items => unmountPosition(items)"
                  @unmount-search="handleSearch"
                />
                <MiniLoader
                  v-if="state.loader && state.items.length === 0"
                  data-testid="CreateProductionTask-ModalLoader"
                />
              </div>
            </div>

            <YButton
              class="create-production-task__button"
              size="small"
              :disabled="!state.items.filter(item => item.isSelected).length"
              @click="handleAddPositions"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="plus" width="16" />
              </template>
              Добавить
            </YButton>
          </div>
        </template>
        <template #2>
          <div class="create-production-task step-2" style="margin-top: 10px">
            <h3
              v-if="!state.inModal"
              class="create-production-task__title"
              data-testid="CreateProductionTask-title"
            >
              Выбранные позиции
            </h3>
            <div
              class="create-production-task__content create-production-task__selected-content"
              data-testid="CreateProductionTask-SelectedContent"
            >
              <h3
                v-if="state.inModal"
                class="create-production-task__title"
                data-testid="CreateProductionTask-title"
              >
                Выбранные позиции
              </h3>
              <div class="create-production-task__table">
                <CommonTable
                  data-testid="CreateProductionTask-CommonTable-SelectedPositions"
                  :change-priory-idx="true"
                  :delete-position="true"
                  :items="state.selectedPositionPO"
                  :type-working="state.productionOperationType"
                  @unmount-change-position="items => deletePosition(items)"
                  @unmount-search="handleSearch"
                />
              </div>
            </div>
            <YButton
              class="create-production-task__button"
              size="small"
              :disabled="!state.selectedPositionPO.length"
              @click="updateOperationList"
            >
              Сформировать операции
            </YButton>
          </div>
        </template>
        <template #3>
          <div
            class="create-production-task step-3"
            :style="{ 'margin-top': state.inModal ? 0 : '10px' }"
          >
            <div
              class="create-production-task__content"
              :style="{ display: state.inModal ? 'block' : 'grid' }"
            >
              <div>
                <OperationTable
                  title="Операции"
                  :data-testid="`CreateProductionTask-OperationTable-${state.productionOperationType}`"
                  :in-modal="state.inModal"
                  :operations="state.operations"
                  :work-type="state.productionOperationType"
                />
              </div>
              <div v-if="!state.inModal">
                <div class="left_block" style="gap: 10px; margin-bottom: 15px">
                  <span data-testid="CreateProductionTask-DateLabel"
                    >Дата выполнения ПЗ:
                  </span>
                  <YCalendar
                    v-model="state.dueDate"
                    class="create-production-task__content__calendar"
                    data-testid="CreateProductionTask-DatePicter"
                    size="small"
                    from-today-time
                    is-small
                  />
                </div>
                <span data-testid="CreateProductionTask-TextareaLabel"
                  >Описание/Примечание:
                </span>
                <YTextarea
                  v-model="state.description"
                  class="create-production-task__content__textarea"
                  data-testid="CreateProductionTask-Textarea"
                  maxlength="250"
                  placeholder="Введите описание"
                  type="minor"
                />
              </div>
            </div>

            <YButton
              v-if="!state.inModal"
              class="create-production-task__button"
              data-testid="CreateProductionTaskFooter-SaveButton"
              size="small"
              :disabled="!state.isOperationsWithUsers"
              @click="createProductionTask"
            >
              Сохранить ПЗ
            </YButton>
            <div
              v-else
              class="create-production-task__action-buttons center_block"
            >
              <YButton
                class="create-production-task__button"
                data-testid="CreateProductionTaskFooter-SaveButton"
                type="outline"
                @click="() => stepsRef.prevStep()"
              >
                Отменить
              </YButton>
              <YButton
                class="create-production-task__button"
                data-testid="CreateProductionTaskFooter-SaveButton"
                :disabled="!state.isOperationsWithUsers"
                @click="addingProductionTask"
              >
                Сохранить ПЗ
              </YButton>
            </div>
            <TaskByUsersTable
              v-if="state.userPositions.length"
              data-testid="CreateProductionTask-TaskByUsersTable"
              :user-positions="state.userPositions"
            />
          </div>
        </template>
      </PageSteps>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import { computed, reactive, ref } from 'vue';
import HeadFilter from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilter.vue';
import { useProductionTaskStore } from '@/stores/production-task';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable';
import {
  IFilterObjectProdTask,
  IDescriptionFilters,
  ICreateProductionTask
} from './interfaces/interface';
import OperationTable from '@/views/Production/ProductionTask/OperationTable.vue';
import { showMessage } from '@/utils/';
import { StockOrderType, copyObject, EntityTypes } from '@pksep/zod-shared';
import { useRoute } from 'vue-router';
import { useFormatPosition } from '@/extensions/production-task/use-format-position';
import BasePage from '@/components/BasePage/BasePage.vue';
import { handleScroll } from '@/utils/pagination';
import PageSteps from '@/components/BasePage/PageSteps.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import { useGlobalStore } from '@/stores/global';

const route = useRoute();
const productionTaskStore = useProductionTaskStore();
const globalStore = useGlobalStore();

const emits = defineEmits(['unmount-add-position']);
const props = defineProps<ICreateProductionTask>();

const state = reactive({
  loader: true,
  items: [],
  openOrderFilter: false,
  getProductionTask: computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMo
      : productionTaskStore.getProductionTaskAss
  ),
  getProductionTaskCount: computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMoCount
      : productionTaskStore.getProductionTaskAssCount
  ),
  allCount: 0,
  userPositions: [],
  // Список операций из металлообработки для ПЗ
  uniqueOperationsMo: [],
  // Список операций из Сборки для ПЗ
  uniqueOperationsAss: [],

  operations: computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss
  ),
  // Выбранные сборки / МО для приоритизации
  selectedPositionPO: [],

  productionOperationType: (props.productionOperationType ||
    route.params.productionType) as StockOrderType,
  historySearch: null,
  description: '',
  filterObject: null,
  onlyDeficit: false,
  currentPage: 0,
  dueDate: new Date(),
  isOperationsWithUsers: computed(() =>
    state.operations.every(item =>
      item.productionOperatioins.every(item => item.selectedUsers.length > 0)
    )
  ),
  inModal: !!props.productionTaskId,
  isCollapsedMenu: computed(() => globalStore.getCollapsedMenu),
  searchStr: ''
});

const stepsRef = ref<InstanceType<(typeof PageSteps)['default']>>();

const arrayByWorkType = (typeWork: StockOrderType) =>
  typeWork === StockOrderType.ass
    ? state.uniqueOperationsAss
    : state.uniqueOperationsMo;

const unmountPosition = (selectedItems: any[]): void => {
  state.items = selectedItems;
};

const handleAddPositions = (): void => {
  state.selectedPositionPO = state.selectedPositionPO.concat(
    state.items.filter(item => item.isSelected)
  );
  stepsRef.value?.nextStep();
  state.items = state.items.map(item => ({ ...item, isSelected: false }));
};

const deletePosition = (selectedItems: any[]): void => {
  state.selectedPositionPO = selectedItems.filter(item => item.isSelected);

  if (
    stepsRef.value?.activeStep === 2 &&
    state.selectedPositionPO.length === 0
  ) {
    stepsRef.value?.prevStep();
  }
};

const unmountOpenOrderFilter = (open: boolean): void => {
  state.openOrderFilter = open;
};

const unmountRefreshFilter = async (
  filters: IFilterObjectProdTask,
  newPage = 0
) => {
  clearAllState();

  if (newPage === 0) {
    state.currentPage = 0;
  }

  state.loader = true;

  if (
    state.productionOperationType === StockOrderType.metall &&
    filters?.range?.end
  ) {
    filters.range.end = new Date(filters.range.end.setHours(23, 59, 59));
  }

  state.filterObject = {
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    onlyDeficit: state.onlyDeficit,
    page: newPage,
    workingType: state.productionOperationType,
    childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
    searchStr: state.searchStr,
    range: filters.range,
    sortReadiness: filters.sortReadiness,
    typeOperationIds: filters.typeOperationIds,
    excludeIds: props.excludeIds
  };

  const detailSorting: IDescriptionFilters = {
    byOrder: filters.byOrder,
    onlyDeficit: state.onlyDeficit,
    childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
    byParents: {
      cbedIds: filters.byParents.cbedIds,
      productIds: filters.byParents.productIds
    },
    typeOperationIds: filters.typeOperationIds
  };

  state.historySearch = detailSorting;

  await productionTaskStore.fetchPlanForProductionTask(state.filterObject);

  state.items = state.getProductionTask.map((item, index) => ({
    ...item,
    myQuantity: Math.min(Math.abs(item.shipmentDeficit), item.maxAvailable),
    isSelected: state.items[index]?.isSelected || false,
    typeIzd: item.type_izd || EntityTypes.detal
  }));
  state.allCount = state.getProductionTaskCount;
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage++;
  const res = await unmountRefreshFilter(state.filterObject, state.currentPage);
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allCount,
    itemsLength: state.items.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot',
    doc: document
  });
};

const handleSearch = async (searchStr: string): Promise<void> => {
  state.searchStr = searchStr;
  await unmountRefreshFilter({ ...state.filterObject, searchStr });
};

const saveProductionTask = async (isNew = true) => {
  const productionOperationPos = useFormatPosition(
    state.selectedPositionPO.map((el, idx) => ({ ...el, idx })),
    state.operations
  ).map(({ id, idx, myQuantity, operationPositions }) => {
    const formatedOperations = operationPositions.map(operPos => {
      return {
        ...operPos,
        operationId: operPos.id,
        employeeId: operPos.employeeIds[0]
      };
    });

    return {
      id,
      idx,
      quantity: Number(myQuantity),
      operationPositions: formatedOperations
    };
  });

  const data = isNew
    ? {
        dueDate: state.dueDate,
        typeWork: state.productionOperationType,
        details_filters: state.historySearch,
        description: state.description,
        productionOperationPos
      }
    : { productionTaskId: props.productionTaskId, productionOperationPos };

  state.loader = true;

  if (isNew) {
    const result = await productionTaskStore.fetchCreateProductionTask(data);

    if (result) {
      showMessage('', 'Производственное задание успешно создано', 's');
      setTimeout(() => window.location.reload(), 1000);
    } else {
      showMessage('', 'Ошибка при создании', 'e');
    }
  } else {
    const promises = data.productionOperationPos.map(pos =>
      productionTaskStore.addingProductionTaskPositions({
        type: state.productionOperationType,
        production_task_id: data.productionTaskId,
        operation_positions: pos.operationPositions,
        quantity: pos.quantity,
        idx: pos.idx,
        ass_id: pos.id,
        metall_id: pos.id
      })
    );

    const results = await Promise.all(promises);
    const result = results.every(Boolean);
    if (result) {
      showMessage('', 'Позиция успешно создано', 's');
      emits('unmount-add-position');
    } else {
      showMessage('', 'Ошибка при создании', 'e');
    }
  }

  setTimeout(() => (state.loader = false), 1000);
};

// Использование:
const createProductionTask = () => saveProductionTask(true);
const addingProductionTask = () => saveProductionTask(false);

const updateOperationList = (): void => {
  state.uniqueOperationsAss.length = 0;
  state.uniqueOperationsMo.length = 0;

  const useArrayOperations = arrayByWorkType(state.productionOperationType);

  for (const item of state.selectedPositionPO) {
    const opers = item.entity?.techProcesses?.operations;
    if (!opers) continue;

    // Формируем список уникальных операций
    for (const operation of opers) {
      const findOper = useArrayOperations.find(
        el => el.tOperationId === operation.tOperationId
      );

      item.selectedUsers.length = 0;
      item.selectedEquipments.length = 0;

      if (!findOper) {
        useArrayOperations.push({
          ...operation,
          counts: 1,
          productionOperatioins: copyObject([item])
        });
      } else {
        findOper.counts += 1;
        findOper.productionOperatioins.push(copyObject(item));
      }
    }
  }

  stepsRef.value?.nextStep();
};

const clearAllState = (): void => {
  state.uniqueOperationsAss.length = 0;
  state.uniqueOperationsMo.length = 0;
};

const handleSwitch = async ({ index }) => {
  state.onlyDeficit = index === 1;
  await unmountRefreshFilter(state.filterObject);
};
</script>

<style scoped>
.create-production-task {
  --height: calc(100vh - 170px);
  padding: 15px;
  background-color: var(--white);
  border-radius: 10px;
  height: var(--height);

  & .create-production-task__content {
    padding: 10px;
    background-color: var(--background-light-color);
    border-radius: 10px;
    height: calc(var(--height) - 226px);

    & .create-production-task__switch {
      width: fit-content;
      margin-bottom: 10px;
    }

    & .create-production-task__content__calendar {
      & :deep(.button-yui-kit) {
        min-height: 24px;
        padding: 5px;
      }
      & :deep(.date-picker-yui-kit__header-btn) {
        padding-left: 10px;
      }
    }
  }

  & .create-production-task__button {
    margin-top: 10px;
    margin-left: auto;
  }

  &.step-2 {
    height: calc(var(--height) + 32px);

    & .create-production-task__content {
      height: calc(var(--height) - 81px);
      margin-top: 10px;
    }
  }

  &.step-3 {
    background-color: transparent;
    padding: 0;

    & .create-production-task__content {
      padding: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      height: fit-content;

      & > div {
        background-color: var(--white);
        border-radius: 10px;
        padding: 15px;
      }

      & .create-production-task__button {
        margin: 15px 0 0 0;
      }

      & .create-production-task__content__textarea {
        margin-top: 15px;
        max-width: 510px;
      }
    }

    & .create-production-task__action-buttons {
      position: absolute;
      bottom: 30px;
      width: 100%;
      gap: 20px;
      box-shadow: 0 0 22px 0 #00000012;
      padding: 15px;

      & button {
        margin: 0;
        min-height: 50px;
      }
    }
  }
}

.step-3 span,
.create-production-task__title {
  padding: 0 0 10px;
  margin: 0;
  font-size: var(--base-page-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
  color: #181818;
}

.step-3 span {
  padding: 0;
}

.in-modal {
  position: relative;
  & .create-production-task {
    padding: 0;
    --height: calc(100vh - 40px);
  }
  & .create-production-task__title-modal {
    font-weight: 700;
    margin: 0 0 15px;
  }

  & .step-2 {
    margin-top: 0 !important;

    & .create-production-task__content {
      margin-top: 0 !important;
    }
  }

  & .step-3 .create-production-task__content {
    margin-top: 0 !important;

    & > div {
      background-color: var(--background-light-color);
    }
  }
}

.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 100px;

  @media screen and (width <= 1500px) {
    max-height: 150px;
  }

  @media screen and (width <= 1080px) {
    max-height: 200px;
  }
}

:deep(.create-production-task__table .scroll-wrapper) {
  max-height: calc(var(--height) - 295px);
}

:deep(.create-production-task__selected-content .scroll-wrapper) {
  max-height: calc(var(--height) - 109px);
}

:deep(.in-modal .create-production-task__selected-content .scroll-wrapper) {
  max-height: calc(var(--height) - 135px);
}

:deep(.create-production-task__table .table-th) {
  line-height: 18px;
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
  margin: 5px 0 15px;
}

:deep(.step-3 fieldset.input-yui-kit .input-yui-kit__input) {
  height: 111px !important;
}

:deep(.order-filter-settings__table) {
  height: calc(100vh - 400px);
}
</style>
