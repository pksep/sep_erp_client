<template>
  <div data-testid="BoardFilters-filter">
    <div class="filter">
      <div>
        <YTooltip
          position="top-center"
          style="z-index: 999"
          :hint="dateTooltip"
        >
          <YCalendar
            is-range
            :data-testid="`BoardFilters-Calendar`"
            :range="state.filterObject.range"
            @change="unmountDatepickerRange"
          />
        </YTooltip>

        <YBaseFilter
          v-model="state.filterObject.typeOperationIds"
          class="modal-operation-teh__filter"
          data-testid="ModalOperationTeh-Content-Block-3-Filter"
          default-option="Все"
          style="width: max-content"
          title="Тип операции:"
          is-posible-to-clear
          is-search
          :options="state.operations"
          @change="unmountWorkingOperation"
        />

        <YFilterTag
          v-if="type === StockOrderType.ass"
          class="board-filters__readiness-to-assembly"
          title="Готовность к сборке: "
          :multiply="false"
          :options="state.readinessOptions"
          :selected-values="[state.filterObject.sortReadiness]"
          @change="unmountChangeReadniess"
        />

        <Chip
          v-if="type === StockOrderType.ass"
          v-model="state.filterObject.shouldReadinessToComplectation"
          class="board-filters__readiness-to-complectation"
          name="read-to-complectation"
          :value="true"
        >
          Готовность к комплектации ({{ countReadinessToComplectation }})
        </Chip>
      </div>
      <div>
        <OrderFilter
          class="board-filters__order-filter"
          data-testid="BoardFilters-OrderFilter"
          data-tour-id="CreateProductionTask-OrderFilter"
          :selected-ids="initialOrdersIds"
          :type-entity="state.filterObject.byOrder.customer"
          @unmount-open="unmountOpenOrderFilter"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="typeOrderFiltering"
        />
        <ParentFilter
          class="board-filters__parent-filter"
          data-tour-id="CreateProductionTask-ParentFilter"
          multiple
          :initial-ids="initialParentIds"
          @unmount-select="unmountParentFilter"
        />
        <ProductionFilter
          class="board-filters__production-filter"
          data-testid="BoardFilters-ProductionFilter"
          :selected-ids="initialProductionTaskIds"
          @unmount-select="selectProductionTask"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { useUsersStore } from '@/stores/users';
import {
  EntityTypes,
  SortReadinesEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { useOperationStore } from '@/stores/operation';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ProductionFilter from '@/components/OnlineBoard/ProductionFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import { IProdTaskState } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import type { IRangeForDatePicker } from '@pksep/yui';
import Chip from '@/UI/Chips/Chip.vue';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import {
  getQueryBoolean,
  getQueryNumberArray,
  getQueryString
} from '@/extensions/filters/query-filter-utils';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
import getInitialByParents from '@/utils/filters/get-initial-by-parents';
import type { CreateProductionTaskQueryValue } from './interfaces/interface';
import { getDefaultProductionTaskPlanSort } from './interfaces/common-table';

const userStore = useUsersStore();
const operationStore = useOperationStore();
const props = withDefaults(
  defineProps<{
    type: StockOrderType;
    countReadinessToComplectation?: number;
    q?: CreateProductionTaskQueryValue;
    parentIds?: CreateProductionTaskQueryValue;
    ordersIds?: CreateProductionTaskQueryValue;
    orderType?: CreateProductionTaskQueryValue;
    typeOperationIds?: CreateProductionTaskQueryValue;
    productionTaskIds?: CreateProductionTaskQueryValue;
    rangeStart?: CreateProductionTaskQueryValue;
    rangeEnd?: CreateProductionTaskQueryValue;
    sortReadiness?: CreateProductionTaskQueryValue;
    shouldReadinessToComplectation?: CreateProductionTaskQueryValue;
  }>(),
  {
    countReadinessToComplectation: 0
  }
);

const emit = defineEmits(['unmount', 'unmount-open-order-filter']);

const initialSearchString = getQueryString(props.q);

const initialParentIds = parseInitialParentIds(getQueryString(props.parentIds));

const initialOrdersIds = getQueryNumberArray(props.ordersIds);

const initialTypeOperationIds = getQueryNumberArray(props.typeOperationIds);

const initialProductionTaskIds = getQueryNumberArray(props.productionTaskIds);

/**
 * Возвращает тип заказов из query или стандартный тип покупателя.
 * @returns Тип заказов для начального состояния фильтра.
 */
const getInitialOrderType = (): OrderTypeEnum => {
  // Query хранит строку, поэтому явно допускаем только известные значения.
  const orderType = getQueryString(props.orderType);

  // Складской тип восстанавливается только по точному значению enum.
  if (orderType === OrderTypeEnum.sclad) return OrderTypeEnum.sclad;

  // Покупатель остается дефолтом для пустого и некорректного query.
  return OrderTypeEnum.buyer;
};

/**
 * Возвращает режим готовности из query или стандартное значение.
 * @returns Начальный фильтр готовности к сборке.
 */
const getInitialSortReadiness = (): SortReadinesEnum => {
  // Query хранит строку, поэтому сравниваем только с допустимыми значениями.
  const sortReadiness = getQueryString(props.sortReadiness);

  // Восстанавливаем активный фильтр готовности, если он был сохранен.
  if (sortReadiness === SortReadinesEnum.yes) return SortReadinesEnum.yes;
  if (sortReadiness === SortReadinesEnum.no) return SortReadinesEnum.no;

  // Пустое и некорректное значение не ограничивает выборку.
  return SortReadinesEnum.any;
};

/**
 * Возвращает дату из query для компонента выбора периода.
 * @param value Значение query-параметра даты.
 * @returns Дата или null для пустого и некорректного значения.
 */
const getInitialRangeDate = (
  value: CreateProductionTaskQueryValue | undefined
): Date | null => {
  // Берем нормализованную строку, так как vue-router может отдать массив.
  const dateString = getQueryString(value);

  // Пустой query означает отсутствие границы периода.
  if (!dateString) return null;

  // Компонент календаря ожидает Date/null в локальном состоянии.
  const date = new Date(dateString);

  // Некорректная дата не должна ломать начальную загрузку страницы.
  return Number.isNaN(date.getTime()) ? null : date;
};

const state = reactive<IProdTaskState>({
  filterObject: {
    range: {
      start: getInitialRangeDate(props.rangeStart),
      end: getInitialRangeDate(props.rangeEnd)
    },
    typeOperationIds: initialTypeOperationIds,
    searchStr: initialSearchString,
    byParents: props.parentIds
      ? getInitialByParents(getQueryString(props.parentIds))
      : {
          productIds: [],
          cbedIds: [],
          detalIds: []
        },
    byOrder: {
      customer: getInitialOrderType(),
      orderId: initialOrdersIds
    },
    childrenByProductionTaskIds: initialProductionTaskIds,
    excludeIds: [],
    onlyDeficit: false,
    page: 1,
    workingType: props.type,
    sort: getDefaultProductionTaskPlanSort(props.type),
    sortReadiness: getInitialSortReadiness(),
    shouldReadinessToComplectation: getQueryBoolean(
      props.shouldReadinessToComplectation
    )
  },
  readinessOptions: [
    {
      value: SortReadinesEnum.yes,
      label: 'Да',
      type: 'green'
    },
    {
      value: SortReadinesEnum.no,
      label: 'Нет',
      type: 'red'
    }
  ],
  operations: []
});

const dateTooltip = computed((): string => {
  return 'Требуемое время готовоности';
});

watch(
  [
    () => state.filterObject.range,
    () => state.filterObject.typeOperationIds,
    () => state.filterObject.sortReadiness
  ],
  () => {
    state.filterObject.shouldReadinessToComplectation = false;
  }
);

watch(
  () => state.filterObject.shouldReadinessToComplectation,
  () => {
    emit('unmount', state.filterObject);
  }
);

/**
 * Загружает доступные типы операций для фильтра.
 */
const fetchOperations = async (): Promise<void> => {
  // Типы операций нужны только для отображения списка значений фильтра.
  const operationResult = await operationStore.getAllTypeOperations(true);

  // YBaseFilter ожидает пары key/value.
  state.operations = operationResult.map(operation => ({
    key: operation.id,
    value: operation.name
  }));
};

/**
 * Изменяет сортировку по готовности
 * @param value
 */
const unmountChangeReadniess = (value: SortReadinesEnum[]): void => {
  // Пустой выбор возвращает фильтр в состояние "любой".
  state.filterObject.sortReadiness = value[0] || SortReadinesEnum.any;
  emit('unmount', state.filterObject);
};

/**
 * Сообщает родителю об изменении выбранных типов операций.
 */
const unmountWorkingOperation = (): void => {
  // Родитель перезагружает таблицу через общий обработчик фильтров.
  emit('unmount', state.filterObject);
};

/**
 * Обновляет фильтр по дочерним производственным заданиям.
 * @param ids Идентификаторы выбранных ПЗ.
 */
const selectProductionTask = (ids: number[]): void => {
  // Пустой вызов от компонента выбора игнорируется.
  if (!ids) return;

  // Сохраняем только ids, так как серверный фильтр не требует полных моделей.
  state.filterObject.childrenByProductionTaskIds = ids;
  return emit('unmount', state.filterObject);
};

/**
 * Обновляет фильтр периода плановой отгрузки.
 * @param range Выбранный диапазон дат.
 */
const unmountDatepickerRange = (range: IRangeForDatePicker): void => {
  // Календарь возвращает готовый объект диапазона для серверного DTO.
  state.filterObject.range = range;
  emit('unmount', state.filterObject);
};

/**
 * Обновляет фильтр по заказам.
 * @param ids Идентификаторы выбранных заказов.
 */
const unmountSelectOrderFilter = (ids: number[]): void => {
  // Пустой список очищает фильтр по заказам.
  state.filterObject.byOrder.orderId = ids.length ? ids : [];

  // Тип покупателя остается дефолтом, если компонент не прислал тип.
  if (!state.filterObject.byOrder.customer) {
    state.filterObject.byOrder.customer = OrderTypeEnum.buyer;
  }

  emit('unmount', state.filterObject);
};

/**
 * Передает родителю состояние раскрытия фильтра заказов.
 * @param open Открыт ли фильтр заказов.
 */
const unmountOpenOrderFilter = (open: boolean): void => {
  // Родитель меняет отступ таблицы, когда панель заказов раскрыта.
  emit('unmount-open-order-filter', open);
};

/**
 * Обновляет фильтр по родительским изделиям, сборкам и деталям.
 * @param data Выбранные родительские сущности.
 */
const unmountParentFilter = async (data: IParentItems[]): Promise<void> => {
  // Перед заполнением полностью очищаем предыдущие группы ids.
  state.filterObject.byParents = {
    productIds: [],
    cbedIds: [],
    detalIds: []
  };

  // Серверный DTO ожидает отдельные массивы ids по типам сущностей.
  data.forEach(item => {
    if (item.type === EntityTypes.product) {
      state.filterObject.byParents.productIds.push(item.id);
    } else if (item.type === EntityTypes.cbed) {
      state.filterObject.byParents.cbedIds.push(item.id);
    } else if (item.type === EntityTypes.detal) {
      state.filterObject.byParents.detalIds.push(item.id);
    }
  });

  emit('unmount', state.filterObject);
};

/**
 * Меняет тип заказов и очищает выбранные ids несовместимого типа.
 * @param filter Новый тип заказов.
 */
const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  // При смене типа старые ids относятся к другой сущности и должны быть сброшены.
  state.filterObject.byOrder.customer = filter;
  state.filterObject.byOrder.orderId = [];
  emit('unmount', state.filterObject);
};

onMounted(async () => {
  try {
    await userStore.getAllUsers({ light: true, checkedCache: false });

    await fetchOperations();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    // Основной запрос запускается даже при офлайн-ошибке загрузки данных фильтра.
    emit('unmount', state.filterObject);
  }
});
</script>

<style scoped>
.filter {
  display: grid;
  gap: 10px;
  & > div {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;

    @media screen and (width <= 1500px) {
      flex-wrap: wrap-reverse;
    }
  }
}

.board-filters__order-filter {
  min-width: 380px;
  width: 380px;
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

.board-filters__production-filter {
  min-width: 410px;
  width: 410px;
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

:deep(.parent-filter) {
  --width: 400px;
  --background: var(--surface-input-secondary);
  border-radius: 5px;
}

:deep(.parent-filter .select-list-yui-kit__list) {
  background-color: var(--surface-input-secondary);
}

:deep(.production-filter) {
  --surface-overlay: var(--surface-input-secondary);
  border-color: transparent;
  border-radius: 5px;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.order-filter {
  padding-block: 9px;
}

:deep(.filter__header) {
  height: 44px;
  max-width: 310px !important;
}

.board-filters__readiness-to-complectation {
  align-self: center;
}
</style>
