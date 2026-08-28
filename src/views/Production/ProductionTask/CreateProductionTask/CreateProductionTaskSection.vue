<template>
  <div class="create-production-task">
    <h3
      v-if="!state.inModal"
      class="create-production-task__title"
      data-testid="CreateProductionTask-title"
    >
      {{
        state.productionOperationType === StockOrderType.ass
          ? 'Формирование списка сборок'
          : 'Формирование списка металлобработки'
      }}
    </h3>

    <div class="header-block">
      <HeadFilter
        data-testid="CreateProductionTask-HeadFilter"
        :count-readiness-to-complectation="state.countReadinessToComplectation"
        :type="state.productionOperationType"
        @unmount="(filters, newPage) => unmountRefreshFilter(filters, newPage)"
        @unmount-open-order-filter="open => unmountOpenOrderFilter(open)"
      />
    </div>

    <div
      class="create-production-task__content"
      data-testid="CreateProductionTask-Content"
      :style="state.openOrderFilter ? { marginLeft: '390px' } : {}"
    >
      <YSwitch
        class="create-production-task__switch"
        :disabled="isDisabledTableControls"
        :items="types"
        @change="handleSwitch"
      />

      <div class="create-production-task__table-wrapper">
        <CommonTable
          class="create-production-task__table"
          sortable
          :data-testid="`CreateProductionTask-CommonTable-${state.productionOperationType}`"
          :is-error-fetch="state.isErrorFetch"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :items="tableItems"
          :type-working="state.productionOperationType"
          @scroll="callPagination"
          @unmount-change-position="items => unmountPosition(items)"
          @unmount-refresh="unmountRefresh"
          @unmount-search="searchStr => handleSearch(searchStr)"
          @unmount-sort="handleSort"
        />
      </div>
    </div>

    <YButton
      class="create-production-task__button"
      size="small"
      :disabled="!state.items.filter(item => item.isSelected).length"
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
import { ICreateProductionTask } from './interfaces/interface';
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
  unmountOpenOrderFilter,
  unmountRefreshFilter,
  handleSearch,
  handleSwitch,
  types
} = useCreateProductionTaskFunctions({
  state: state.value,
  props,
  emits: dummyEmits
});

const emits = defineEmits<{
  (e: 'unmount-positions'): void;
}>();

/**
 * Возвращает позиции, которые еще не добавлены в выбранный список ПЗ.
 */
const tableItems = computed(() => {
  // Скрываем уже выбранные позиции из таблицы доступных позиций.
  return state.value.items.filter(
    item =>
      !state.value.selectedPositionPO.some(
        selectedItem => selectedItem.id === item.id
      )
  );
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
  // Следующая страница определяется до запроса, чтобы composable включил isPaginating.
  state.value.currentPage++;
  await unmountRefreshFilter(state.value.filterObject, state.value.currentPage);
};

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
  height: var(--height);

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

.create-production-task__table {
  --table-background-color: var(--surface-input-secondary);
}

:deep(.create-production-task__table-wrapper .table-th) {
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
  margin: 5px 0 15px;
}
</style>
