<template>
  <BasePage data-testid="CreateProductionTask-Container">
    <template #default>
      <PageSteps
        ref="stepsRef"
        :disabled-next="!state.selectedPositionPO.length"
      >
        <template #1>
          <h3
            class="create-production-task__title"
            style="padding-block: 10px 15px"
          >
            Создание производственного задания
          </h3>
          <div class="create-production-task">
            <h3
              class="create-production-task__title"
              data-testid="CreateProductionTask-title"
            >
              Формирование списка сборок/деталей
            </h3>
            <HeadFilter
              @unmount="unmountRefreshFilter"
              data-testid="CreateProductionTask-HeadFilter"
            />
            <div
              class="create-production-task__content"
              data-testid="CreateProductionTask-Content"
            >
              <YSwitch
                class="create-production-task__switch"
                :items="['Все', 'Дефициты']"
                @change="handleSwitch"
              />
              <div class="create-production-task__table">
                <CommonTable
                  :items="
                    state.items.filter(item =>
                      state.selectedPositionPO.every(
                        selectedItem => selectedItem.id !== item.id
                      )
                    )
                  "
                  :type-working="state.productionOperationType"
                  @unmount-change-position="items => unmountPosition(items)"
                  :data-testid="`CreateProductionTask-CommonTable-${state.productionOperationType}`"
                  @scroll="callPagination"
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
                <YIcon width="16" height="16" name="plus" />
              </template>
              Добавить
            </YButton>
          </div>
        </template>
        <template #2>
          <div class="create-production-task step-2" style="margin-top: 10px">
            <h3
              class="create-production-task__title"
              data-testid="CreateProductionTask-title"
            >
              Выбранные позиции
            </h3>
            <div
              class="create-production-task__content create-production-task__selected-content"
              data-testid="CreateProductionTask-SelectedContent"
            >
              <div class="create-production-task__table">
                <CommonTable
                  :items="state.selectedPositionPO"
                  :type-working="state.productionOperationType"
                  :change-priory-idx="true"
                  :delete-position="true"
                  @unmount-change-position="items => deletePosition(items)"
                  data-testid="CreateProductionTask-CommonTable-SelectedPositions"
                />
              </div>
            </div>
            <YButton
              class="create-production-task__button"
              size="small"
              :disabled="!state.selectedPositionPO.length"
              @click="updateOperationList"
            >
              <template v-slot:left-icon>
                <YIcon width="16" height="16" name="plus" />
              </template>
              Сформировать операции
            </YButton>
          </div>
        </template>
        <template #3>
          <div class="create-production-task step-3" style="margin-top: 10px">
            <div class="create-production-task__content">
              <div>
                <OperationTable
                  :work-type="state.productionOperationType"
                  :title="
                    state.productionOperationType === StockOrderType.ass
                      ? 'Операции Сборки'
                      : 'Операции Металлообркботки'
                  "
                  :operations="
                    state.productionOperationType === StockOrderType.ass
                      ? state.uniqueOperationsAss
                      : state.uniqueOperationsMo
                  "
                  @remove-item="
                    state.productionOperationType === StockOrderType.metall
                      ? removeUniqueOperation
                      : null
                  "
                  :data-testid="`CreateProductionTask-OperationTable-${state.productionOperationType}`"
                />
              </div>
              <div>
                <div class="left_block" style="gap: 10px; margin-bottom: 15px">
                  <span data-testid="CreateProductionTask-DateLabel"
                    >Дата выполнения ПЗ:
                  </span>
                  <YCalendar
                    from-today-time
                    is-small
                    v-model="state.dueDate"
                    size="small"
                    data-testid="CreateProductionTask-DatePicter"
                  />
                </div>
                <span data-testid="CreateProductionTask-TextareaLabel"
                  >Описание/Примечание:
                </span>
                <YTextarea
                  class="create-production-task__content__textarea"
                  placeholder="Введите описание"
                  maxlength="250"
                  v-model="state.description"
                  type="minor"
                  data-testid="CreateProductionTask-Textarea"
                />
              </div>
            </div>

            <YButton
              @click="createProductionTask"
              size="small"
              class="create-production-task__button"
              data-testid="CreateProductionTaskFooter-SaveButton"
            >
              Сохранить ПЗ
            </YButton>
            <TaskByUsersTable
              v-if="state.userPositions.length"
              :user-positions="state.userPositions"
              data-testid="CreateProductionTask-TaskByUsersTable"
            />
          </div>
        </template>
      </PageSteps>
    </template>
  </BasePage>
  <Loader v-if="state.loader" data-testid="CreateProductionTask-Loader" />
</template>

<script setup lang="ts">
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable';
import { reactive, ref } from 'vue';
import HeadFilter from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilter';
import { useProductionTaskStore } from '@/stores/production-task';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable';
import {
  IFilterObjectProdTask,
  IDescriptionFilters
} from './interfaces/interface';
import OperationTable from '@/views/Production/ProductionTask/OperationTable';
import { showMessage } from '@/utils/';
import {
  CreateProductionTaskDtoZodType,
  StockOrderType,
  copyObject,
  EntityTypes
} from '@sep-erp-server/zod-shared';
import { useRoute } from 'vue-router';
import { useFormatPosition } from '@/extensions/production-task/use-format-position';
import BasePage from '@/components/BasePage/BasePage.vue';
import { handleScroll } from '@/utils/pagination';
import PageSteps from '@/components/BasePage/PageSteps.vue';

const route = useRoute();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  items: [],
  allCount: 0,
  userPositions: [],
  // Список операций из металлообработки для ПЗ
  uniqueOperationsMo: [],
  // Список операций из Сборки для ПЗ
  uniqueOperationsAss: [],
  // Выбранные металлообработки для ПЗ
  metaloworkingPositions: [],
  // Выбранные Сборки для ПЗ
  assemblyPositions: [],
  // Выбранные сборки / МО для приоритизации
  selectedPositionPO: [],

  productionOperationType: route.params.productionType as StockOrderType,
  historySearch: null,
  description: '',
  filterObject: null,
  onlyDeficit: false,
  currentPage: 0,
  dueDate: new Date()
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

const unmountRefreshFilter = async (
  filters: IFilterObjectProdTask,
  newPage = 0
) => {
  clearAllState();

  if (newPage === 0) {
    state.currentPage = 0;
  }

  state.loader = true;

  state.filterObject = {
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    onlyDeficit: state.onlyDeficit,
    page: newPage,
    workingType: state.productionOperationType,
    childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
    searchStr: filters.searchStr,
    range: filters.range,
    sortReadiness: filters.sortReadiness,
    typeOperationIds: filters.typeOperationIds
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

  const res = await productionTaskStore.fetchPlanForProductionTask(
    state.filterObject
  );
  state.items = res.rows.map(item => ({
    ...item,
    isSelected: false,
    typeIzd: item.type_izd || EntityTypes.detal
  }));
  state.allCount = res.count;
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

const createProductionTask = async () => {
  let productionOperations =
    state.productionOperationType === StockOrderType.metall
      ? state.metaloworkingPositions
      : state.assemblyPositions;

  // Добавляем приоритет
  productionOperations.forEach((el, inx) => (el.idx = inx));

  const operations =
    state.productionOperationType === StockOrderType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss;

  productionOperations = useFormatPosition(productionOperations, operations);

  const data: CreateProductionTaskDtoZodType = {
    dueDate: state.dueDate,
    typeWork: state.productionOperationType,
    details_filters: state.historySearch,
    productionOperationPos: productionOperations.map(el => ({
      id: el.id,
      idx: el.idx,
      quantity: el.myQuantity,
      operationPositions: el.operationPositions
    })),
    description: state.description
  };

  state.loader = true;
  const result = await productionTaskStore.fetchCreateProductionTask(data);

  result
    ? showMessage('', 'Производственное задание успешно создано', 's')
    : showMessage(
        '',
        'Произошла ошибка при создании производственного задания',
        'e'
      );

  // setTimeout(() => window.location.reload(), 1000);
  state.loader = false;
};

const updateOperationList = (): void => {
  state.uniqueOperationsAss.length = 0;
  state.uniqueOperationsMo.length = 0;

  const useArrayOperations = arrayByWorkType(state.productionOperationType);
  const useArray =
    state.productionOperationType === StockOrderType.ass
      ? state.assemblyPositions
      : state.metaloworkingPositions;

  for (const item of useArray) {
    const opers = item.entity?.techProcesses?.operations;
    if (!opers) continue;

    // Формируем список уникальных операций
    for (const operation of opers) {
      const findOper = useArrayOperations.find(
        el => el.tOperationId === operation.tOperationId
      );

      item.selectedUsers.length = 0;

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
  state.assemblyPositions.length = 0;
  state.metaloworkingPositions.length = 0;
};

const handleSwitch = async ({ index }) => {
  state.onlyDeficit = index === 1;
  await unmountRefreshFilter(state.filterObject);
};

const removeUniqueOperation = (tOperationId: number): void => {
  if (state.productionOperationType === StockOrderType.ass) {
    state.uniqueOperationsAss = state.uniqueOperationsAss.filter(
      el => el.tOperationId !== tOperationId
    );
  } else {
    state.uniqueOperationsMo = state.uniqueOperationsMo.filter(
      el => el.tOperationId !== tOperationId
    );
  }
};
</script>

<style scoped>
.create-production-task {
  padding: 15px;
  background-color: var(--white);
  border-radius: 10px;
  height: calc(100vh - 170px);

  & .create-production-task__content {
    padding: 10px;
    background-color: var(--blue15);
    border-radius: 10px;
    height: calc(100vh - 396px);

    & .create-production-task__switch {
      width: fit-content;
      margin-bottom: 10px;
    }
  }

  & .create-production-task__button {
    margin-top: 10px;
    margin-left: auto;
  }

  &.step-2 {
    height: calc(100vh - 138px);
    & .create-production-task__content {
      height: calc(100vh - 256px);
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

:deep(.create-production-task__table .scroll-wrapper) {
  max-height: calc(100vh - 465px);
}

:deep(.create-production-task__selected-content .scroll-wrapper) {
  max-height: calc(100vh - 279px);
}

:deep(.create-production-task__table .table-th) {
  line-height: 18px;
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
  margin-bottom: 15px;
}

:deep(fieldset.input-yui-kit .input-yui-kit__input) {
  height: 111px !important;
}
</style>
