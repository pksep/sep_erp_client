<template>
  <div class="create-production-task">
    <h3
      v-if="!state.inModal"
      class="create-production-task__title"
      data-testid="CreateProductionTask-title"
    >
      {{
        isDecomposition
          ? 'Выберите позицию родительского ПЗ'
          : state.productionOperationType === StockOrderType.ass
            ? 'Формирование списка сборок'
            : 'Формирование списка металлобработки'
      }}
    </h3>

    <div v-if="!isDecomposition" class="header-block">
      <HeadFilter
        data-testid="CreateProductionTask-HeadFilter"
        :count-readiness-to-complectation="state.countReadinessToComplectation"
        :order-type="props.orderType"
        :orders-ids="props.ordersIds"
        :parent-ids="props.parentIds"
        :production-task-ids="props.productionTaskIds"
        :q="props.q"
        :range-end="props.rangeEnd"
        :range-start="props.rangeStart"
        :should-readiness-to-complectation="
          props.shouldReadinessToComplectation
        "
        :sort-readiness="props.sortReadiness"
        :type="state.productionOperationType"
        :type-operation-ids="props.typeOperationIds"
        @unmount="(filters, newPage) => unmountRefreshFilter(filters, newPage)"
      />
    </div>

    <div
      class="create-production-task__content"
      data-testid="CreateProductionTask-Content"
    >
      <YSwitch
        v-if="!isDecomposition"
        class="create-production-task__switch"
        data-tour-id="CreateProductionTask-PositionViewSwitch"
        :default-value="selectedSwitchLabel"
        :disabled="isDisabledTableControls"
        :items="types"
        @change="handleSwitch"
      />

      <div class="create-production-task__table-wrapper">
        <CommonTable
          class="create-production-task__table"
          sortable
          :always-enable-selection="isDecomposition"
          :data-testid="`CreateProductionTask-CommonTable-${state.productionOperationType}`"
          :is-error-fetch="state.isErrorFetch"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :items="tableItems"
          :search-value="state.searchStr"
          :type-working="state.productionOperationType"
          @scroll="event => !isDecomposition && callPagination(event)"
          @unmount-change-position="items => unmountPosition(items)"
          @unmount-refresh="unmountRefresh"
          @unmount-search="searchStr => handleSearchByMode(searchStr)"
          @unmount-sort="handleSort"
        />
      </div>
    </div>

    <YButton
      class="create-production-task__button"
      data-tour-id="CreateProductionTask-AddPositions"
      size="small"
      :disabled="!state.selectedAvailablePositions.length"
      @click="handleAddPositionsWithEmit"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить
    </YButton>
  </div>
</template>

<script setup lang="ts">
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import HeadFilter from '@/views/Production/ProductionTask/CreateProductionTask/HeadFilter.vue';
import {
  CreateProductionTaskMode,
  ICreateProductionTask
} from './interfaces/interface';
import { handleScroll } from '@/utils/pagination';
import { StockOrderType } from '@pksep/zod-shared';

import { useCreateProductionTaskFunctions } from '@/views/Production/ProductionTask/CreateProductionTask/extenstions/use-create-production-task-functions';
import { ICreateProductionTaskState } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/production-task-extenstions';
import { computed } from 'vue';
import {
  getDefaultProductionTaskPlanSort,
  IProductionTaskPlanSortItem
} from './interfaces/common-table';
const state = defineModel<ICreateProductionTaskState>();

const props = defineProps<ICreateProductionTask>();

const dummyEmits = () => {};

const {
  unmountPosition,
  handleAddPositions,
  unmountRefreshFilter,
  handleSearch,
  handleSwitch,
  selectedSwitchLabel,
  types
} = useCreateProductionTaskFunctions({
  state: state.value,
  props,
  emits: dummyEmits
});

const emits = defineEmits<{
  (e: 'unmount-positions'): void;
}>();

const isDecomposition = computed(
  () => props.mode === CreateProductionTaskMode.decomposition
);

/**
 * Возвращает позиции, которые еще не добавлены в выбранный список ПЗ.
 */
const tableItems = computed(() => {
  // При разделении поиск работает только по переданным позициям родителя.
  const normalizedSearch = isDecomposition.value
    ? state.value.searchStr.trim().toLocaleLowerCase()
    : '';

  // Скрываем уже выбранные позиции из таблицы доступных позиций.
  return state.value.items.filter(item => {
    const isAlreadySelected = state.value.selectedPositionPO.some(
      selectedItem => selectedItem.id === item.id
    );

    if (isAlreadySelected) return false;
    if (!normalizedSearch) return true;

    // Используем те же видимые поля, что и штатная таблица позиций.
    const searchableValue = [
      item.entity?.name,
      item.entity?.articl,
      item.entity?.designation
    ]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase();

    return searchableValue.includes(normalizedSearch);
  });
});

/**
 * Блокирует переключатель фильтра дефицитов на время загрузки таблицы или действия.
 */
const isDisabledTableControls = computed((): boolean => {
  // Нельзя менять фильтр, пока таблица перезагружается или догружает страницу.
  return (
    state.value.loader || state.value.isLoading || state.value.isPaginating
  );
});

/**
 * Загружает следующую страницу доступных позиций с пагинационным skeleton.
 */
const paginationFetch = async (): Promise<void> => {
  // Запоминаем видимые строки: следующая страница может состоять из выбранных позиций.
  const visibleItemsCount = tableItems.value.length;

  while (
    state.value.items.length < state.value.allCount &&
    tableItems.value.length === visibleItemsCount &&
    !state.value.isErrorFetch
  ) {
    // При отсутствии новых строк останавливаем догрузку, чтобы не повторять пустые запросы.
    const loadedItemsCount = state.value.items.length;

    // Используем штатную загрузку страницы с текущими фильтрами и сортировкой.
    state.value.currentPage++;
    await unmountRefreshFilter(
      state.value.filterObject,
      state.value.currentPage
    );

    if (state.value.items.length <= loadedItemsCount) break;
  }
};

/**
 * Догружает доступные позиции после возврата на первый шаг с пустой таблицей.
 */
const ensureAvailablePositions = async (): Promise<void> => {
  // Разделение ПЗ работает с фиксированным набором позиций без серверной пагинации.
  if (isDecomposition.value || tableItems.value.length > 0) return;

  // Повторный запрос остается за штатным обработчиком ошибки таблицы.
  if (
    !state.value.filterObject ||
    state.value.isLoading ||
    state.value.isPaginating ||
    state.value.isErrorFetch
  ) {
    return;
  }

  // Если загруженные строки все выбраны, переходим к следующей странице плана.
  await paginationFetch();
};

defineExpose({ ensureAvailablePositions });

/**
 * Повторяет ошибочный запрос доступных позиций с текущими фильтрами и страницей.
 */
const unmountRefresh = async (): Promise<void> => {
  // Без сохраненных фильтров повторный запрос выполнить невозможно.
  if (!state.value.filterObject) return;

  // Передаем текущую страницу, чтобы не пропустить ошибочную пагинацию.
  await unmountRefreshFilter(state.value.filterObject, state.value.currentPage);
};

/**
 * Перезагружает первую страницу с выбранным порядком сортировки.
 * @param sort Активные правила сортировки в порядке их приоритета.
 */
const handleSort = async (
  sort: IProductionTaskPlanSortItem[]
): Promise<void> => {
  // До первого запроса фильтры ещё могут не быть инициализированы HeadFilter.
  if (!state.value.filterObject) return;

  // Новая сортировка всегда начинается с первой страницы полного результата.
  const requestSort = sort.length
    ? sort
    : getDefaultProductionTaskPlanSort(state.value.productionOperationType);

  // Пустое состояние заголовков возвращает типозависимый порядок страницы.
  await unmountRefreshFilter(
    { ...state.value.filterObject, sort: requestSort },
    0
  );
};

/**
 * Обрабатывает прокрутку таблицы и запускает догрузку следующей страницы.
 * @param event - Событие прокрутки таблицы.
 */
const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.value.allCount,
    itemsLength: state.value.items.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot',
    doc: document
  });
};

/**
 * Выполняет серверный поиск только для обычного планирования.
 * При разделении набор ограничен позициями родителя и не требует запроса.
 * @param searchStr Строка поиска из штатной таблицы.
 */
const handleSearchByMode = async (searchStr: string): Promise<void> => {
  // Для фиксированного набора разделения сохраняем строку локального поиска.
  if (isDecomposition.value) {
    state.value.searchStr = searchStr;
    return;
  }

  await handleSearch(searchStr);
};

/**
 * Добавляет выбранные позиции и сообщает родителю о переходе на следующий шаг.
 */
const handleAddPositionsWithEmit = (): void => {
  handleAddPositions();
  emits('unmount-positions');
};
</script>

<style scoped>
.create-production-task {
  --height: calc(100vh - 170px);
  padding: 15px;
  background-color: var(--surface-overlay);
  border-radius: 10px;

  & .create-production-task__content {
    padding: 10px;
    background-color: var(--surface-input-secondary);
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
}

.create-production-task__title {
  padding: 0 0 10px;
  margin: 0;
  font-size: var(--base-page-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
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

.create-production-task__table {
  height: calc(var(--height) - 295px);
}

:deep(.create-production-task__table-wrapper .table-th) {
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
  margin: 5px 0 15px;
}
</style>
