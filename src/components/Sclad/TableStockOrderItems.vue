<template>
  <YTable
    class="table-stock-order-items"
    :data-testid="`${props.dataTestid}-TableStockOrderItems-Table`"
  >
    <template #colspan>
      <col style="width: 26px" />
      <col class="table-stock-order-items__col" style="width: 100px" />
      <col class="table-stock-order-items__col" style="width: 140px" />
      <col class="table-stock-order-items__col" style="width: 180px" />
      <col class="table-stock-order-items__col" style="width: 100px" />
      <col class="table-stock-order-items__col" style="width: 70px" />
      <col class="table-stock-order-items__col" style="width: 85px" />
    </template>

    <template #head>
      <YHeadTableRow
        class="table-stock-order-items__head-row"
        :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead`"
      >
        <YTableTh
          class="table-stock-order-items__th"
          data-tour-id="TableStockOrderItems-Column-Stolbec1-1"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead-Select`"
        >
          <div class="table-stock-order-items__wrapper">
            <YCheckbox
              v-model="state.isAllSelected"
              class="table-stock-order-items__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-TableStockOrderItems-SelectAll`"
              :disabled="isAllSelectedDisable"
              @change="isSelected => handleAllSelect(isSelected)"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="table-stock-order-items__th"
          data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumber-2"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead-Number`"
        >
          {{ $t('stockOrder.complectTable.headers.number') }}
        </YTableTh>

        <YTableTh
          class="table-stock-order-items__th"
          data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersDesignation-3"
          style="padding-inline: 20px"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead-Designation`"
        >
          {{ $t('stockOrder.complectTable.headers.designation') }}
        </YTableTh>

        <YTableTh
          class="table-stock-order-items__th"
          data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersName-4"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead-Name`"
        >
          {{ $t('stockOrder.complectTable.headers.name') }}
        </YTableTh>

        <YTableTh
          class="table-stock-order-items__th"
          data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersStatus-5"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead-Status`"
        >
          {{ $t('stockOrder.complectTable.headers.status') }}
        </YTableTh>

        <YTableTh
          class="table-stock-order-items__th"
          data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumberdone-6"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead-NumberDone`"
        >
          {{ $t('stockOrder.complectTable.headers.numberDone') }}
        </YTableTh>

        <YTableTh
          class="table-stock-order-items__th"
          data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumberinorder-7"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableHead-NumberInOrder`"
        >
          {{ $t('stockOrder.complectTable.headers.numberInOrder') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        data-tour-id="TableStockOrderItems-Filter-PoiskPoNomeruZakaza-1"
        placeholder="Поиск по номеру заказа"
        show-history
        :data-testid="`${props.dataTestid}-TableStockOrderItems-SearchInput`"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="item in items"
        :key="item.id"
        class="table-stock-order-items__row"
        :data-testid="`${props.dataTestid}-TableStockOrderItems-TableRow-${item.id}`"
        @click="handleClickRow(item)"
      >
        <YTableTd
          class="table-stock-order-items__td"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableData-Select`"
        >
          <div class="table-stock-order-items__wrapper">
            <YTooltip
              class="table-stock-order-items__tooltip"
              position="top-left"
              :data-testid="`${props.dataTestid}-TableStockOrderItems-Tooltip-${item.id}`"
              :hint="$t('stockOrder.complectTable.selectDiabled')"
              :is-can-show="item.ban"
            >
              <YCheckbox
                v-model="item.isSelected"
                class="table-stock-order-items__checkbox"
                size="small"
                :data-testid="`${props.dataTestid}-TableStockOrderItems-Checkbox-${item.id}`"
                :disabled="item.isDisabled"
                @change="isSelected => handleSelect(item.id, isSelected)"
                @click.stop
              />
            </YTooltip>
          </div>
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableData-Number-${item.id}`"
        >
          {{ numberOrder }}
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableData-Designation-${item.id}`"
        >
          <template v-if="item.detal">
            {{ item.detal?.designation }}
          </template>

          <template v-else-if="item.product">
            {{ item.product?.designation }}
          </template>

          <template v-else-if="item.cbed">
            {{ item.cbed?.designation }}
          </template>
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableData-Name-${item.id}`"
        >
          <template v-if="item.detal">
            {{ item.detal?.name }}
            <AlertTriangle
              v-if="item.detal?.attention"
              :text="item.detal?.description"
            />
            <DiscontinuedIcon v-if="item.detal?.discontinued" />
          </template>

          <template v-else-if="item.product">
            {{ item.product?.name }}
            <AlertTriangle
              v-if="item.product?.attention"
              :text="item.product?.description"
            />
            <DiscontinuedIcon v-if="item.product?.discontinued" />
          </template>

          <template v-else-if="item.cbed">
            {{ item.cbed?.name }}
            <AlertTriangle
              v-if="item.cbed?.attention"
              :text="item.cbed?.description"
            />
            <DiscontinuedIcon v-if="item.cbed?.discontinued" />
          </template>
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableData-Status-${item.id}`"
        >
          <YBadges
            class="table-stock-order-items__badges"
            disabled
            :text="$t(`stockOrder.status.${item.statusLabel}`)"
            :type="item.statusBadgesType"
          />
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td table-stock-order-items__td_center"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableData-NumberDone-${item.id}`"
        >
          {{ item.count_create }}
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td table-stock-order-items__td_center"
          :data-testid="`${props.dataTestid}-TableStockOrderItems-TableData-NumberInOrder-${item.id}`"
        >
          <YInputNumber
            class="secondary count-shipments"
            min="0"
            size="small"
            :disabled="item.ban"
            :model-value="item.count_shipments"
            @click.stop
            @update:modelValue="val => handleCountShipmentsChange(item, +val)"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IComputedTableStockOrderItem,
  ITableStockOrderItemsEmit,
  TTableStockOrderItemBadgesType,
  ITableStockOrderItemsProps,
  ITableStockOrderItem
} from '@/components/Sclad/interfaces/interfaces';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { StatusStockOrderEnum } from '@pksep/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

defineOptions({
  name: 'TableStockOrderItems'
});

const props = withDefaults(defineProps<ITableStockOrderItemsProps>(), {
  dataTestid: 'TableStockOrderItems'
});

const emit = defineEmits<ITableStockOrderItemsEmit>();

const items = computed<IComputedTableStockOrderItem[]>(() =>
  state.items.map<IComputedTableStockOrderItem>(item => {
    let statusLabel: StatusStockOrderEnum = StatusStockOrderEnum.ordered;
    let statusBadgesType: TTableStockOrderItemBadgesType = 'blue';

    switch (item.status) {
      case StatusStockOrderEnum.archive:
        statusLabel = StatusStockOrderEnum.archive;
        statusBadgesType = 'pink';
        break;

      case StatusStockOrderEnum.ready:
        statusLabel = StatusStockOrderEnum.ready;
        statusBadgesType = 'green';
        break;

      case StatusStockOrderEnum.ordered:
        statusLabel = StatusStockOrderEnum.ordered;
        statusBadgesType = 'blue';
        break;

      default:
        statusLabel = StatusStockOrderEnum.ordered;
        statusBadgesType = 'blue';
    }

    return {
      statusLabel,
      statusBadgesType,
      ...item
    };
  })
);

const isAllSelectedDisable = computed(() => {
  if (items.value.length === 0) return true;
  const isAllBanItems = items.value.every(item => {
    if (item.ban) return item.ban;

    return item.status === StatusStockOrderEnum.ready;
  });

  return isAllBanItems;
});

const state = reactive<{
  items: ITableStockOrderItem[];
  isAllSelected: boolean;
  searchString: string;
  changedItems: ITableStockOrderItem[];
  sortDescWarehouseReadinessDate: boolean | undefined;
}>({
  items: [],
  isAllSelected: false,
  searchString: '',
  changedItems: [],
  sortDescWarehouseReadinessDate: undefined
});

/**
 * Проверяет, что дата готовности склада может быть корректно преобразована во время.
 */
const getDateTime = (date: Date | string | null | undefined): number | null => {
  // Возвращаем null для пустого значения даты.
  if (!date) return null;

  // Преобразуем дату в timestamp для дальнейшего сравнения.
  const time = new Date(date).getTime();

  // Возвращаем null, если дата невалидная.
  if (Number.isNaN(time)) return null;

  // Возвращаем корректное числовое значение времени.
  return time;
};

/**
 * Возвращает флаг направления сортировки по дате готовности склада.
 */
const getWarehouseReadinessSortDesc = (): boolean => {
  // Используем сортировку по возрастанию, если явное направление не выбрано.
  return state.sortDescWarehouseReadinessDate ?? false;
};

/**
 * Проверяет, что позиция должна отображаться в нижней группе таблицы.
 */
const getIsBottomGroupItem = (item: ITableStockOrderItem): boolean => {
  // Готовые позиции не считаем заблокированными для группировки.
  if (item.status === StatusStockOrderEnum.ready) return false;

  // Возвращаем фактическое значение блокировки позиции.
  return item.ban ?? false;
};

/**
 * Сравнивает позиции по группе отображения в таблице.
 */
const compareByBottomGroup = (
  a: ITableStockOrderItem,
  b: ITableStockOrderItem
): number => {
  // Получаем признак нижней группы для первой позиции.
  const aBan = getIsBottomGroupItem(a);

  // Получаем признак нижней группы для второй позиции.
  const bBan = getIsBottomGroupItem(b);

  // Сохраняем порядок, если обе позиции относятся к одной группе.
  if (aBan === bBan) return 0;

  // Опускаем заблокированные позиции ниже доступных.
  return aBan ? 1 : -1;
};

/**
 * Сравнивает позиции по дате плановой готовности склада.
 */
const compareByWarehouseReadinessDate = (
  a: ITableStockOrderItem,
  b: ITableStockOrderItem
): number => {
  // Получаем направление сортировки с дефолтом для undefined.
  const sortDescWarehouseReadinessDate = getWarehouseReadinessSortDesc();

  // Получаем timestamp даты первой позиции.
  const aTime = getDateTime(a.warehouse_readiness_date);

  // Получаем timestamp даты второй позиции.
  const bTime = getDateTime(b.warehouse_readiness_date);

  // Сравниваем две валидные даты по выбранному направлению.
  if (aTime !== null && bTime !== null) {
    return sortDescWarehouseReadinessDate ? bTime - aTime : aTime - bTime;
  }

  // Поднимаем пустую дату вверх только при сортировке по убыванию.
  if (bTime !== null && aTime === null) {
    return sortDescWarehouseReadinessDate ? -1 : 1;
  }

  // Опускаем пустую дату вниз при сортировке по возрастанию.
  if (bTime === null && aTime !== null) {
    return sortDescWarehouseReadinessDate ? 1 : -1;
  }

  // Сохраняем взаимный порядок строк, если обе даты пустые.
  return 0;
};

/**
 * Сравнивает позиции таблицы с учетом группы и даты готовности склада.
 */
const compareStockOrderItems = (
  a: ITableStockOrderItem,
  b: ITableStockOrderItem
): number => {
  // Сначала сравниваем позиции по группе отображения.
  const bottomGroupCompare = compareByBottomGroup(a, b);

  // Возвращаем результат группировки, если позиции относятся к разным группам.
  if (bottomGroupCompare !== 0) return bottomGroupCompare;

  // Сортируем позиции внутри группы по дате готовности склада.
  return compareByWarehouseReadinessDate(a, b);
};

const unmountSelect = (): void => {
  const selectedItemIds = state.items
    .filter(item => item.isSelected)
    .map(item => item.id);

  emit('unmount-select', selectedItemIds);
};

const handleSearch = () => {
  emit('unmount-search', state.searchString);
};

const handleSelect = (id: number, isSelected: boolean): void => {
  const item = state.items.find(item => item.id === id);

  if (item && !item.isDisabled) {
    item.isSelected = isSelected;

    setIsAllSelected();
    unmountSelect();
  }
};

const handleClickRow = (item: ITableStockOrderItem): void => {
  handleSelect(item.id, !item.isSelected);
};

const handleAllSelect = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;

  setAllItemsSelected(isSelected);
  unmountSelect();
};

watch(
  () => props.items,
  () => setItems(),
  {
    deep: true
  }
);

const setItems = (): void => {
  const cloned = props.items;

  if (cloned.length === 0) {
    state.isAllSelected = false;
  }

  state.items = cloned.map<ITableStockOrderItem>(item => {
    let type: StatusStockOrderEnum = StatusStockOrderEnum.ordered;

    type =
      item.count_shipments <= item.count_create
        ? StatusStockOrderEnum.ready
        : type;

    const isDisabled = item.ban || type === StatusStockOrderEnum.ready;

    if (type !== StatusStockOrderEnum.ready)
      type = item.ban ? StatusStockOrderEnum.archive : type;
    setIsAllSelected();
    return {
      isSelected: false,
      status: type,
      isDisabled,
      ...item
    };
  });

  state.items = state.items.sort(compareStockOrderItems);

  state.changedItems = state.changedItems.filter(chItem => {
    const item = state.items.find(it => it.id === chItem.id);
    return !item?.isDisabled;
  });
  emit('unmount-changed-items', state.changedItems);
};

const setAllItemsSelected = (isSelected: boolean): void => {
  state.items.forEach(item => {
    if (!item.ban) {
      item.isSelected = isSelected;
    }
  });
};

const setIsAllSelected = (): void => {
  nextTick(() => {
    const isAllSelected = state.items.every(item => {
      if (item.ban) return true;
      return item.isSelected;
    });

    const isExistNotBanElement = state.items.some(item => item.ban === false);

    if (isExistNotBanElement) {
      state.isAllSelected = isAllSelected;
    } else {
      state.isAllSelected = false;
    }
  });
};

const handleCountShipmentsChange = (
  item: ITableStockOrderItem,
  val: number
) => {
  const idx = state.changedItems.findIndex(ch => ch.id === item.id);

  if (item.count_shipments !== val) {
    const updated = { ...item, count_shipments: val };
    idx === -1
      ? state.changedItems.push(updated)
      : (state.changedItems[idx] = updated);
  } else if (idx !== -1) {
    state.changedItems.splice(idx, 1);
  }

  emit('unmount-changed-items', state.changedItems);
};

onMounted(() => {
  setItems();
});
</script>

<style scoped>
.table-stock-order-items {
  width: 100%;
}

.table-stock-order-items .table-stock-order-items__th {
  height: 66px;
  --th-horizontal-padding: 8px;
}

.table-stock-order-items__th.table-stock-order-items__th_search {
  background-color: var(--surface-overlay);
  height: 50px;
  --th-vertical-padding: 0px;
}

:deep(
    .table-stock-order-items__th.table-stock-order-items__th_search
      .search-yui-kit
  ) {
  height: 40px !important;
}
.table-stock-order-items__wrapper,
.table-stock-order-items .table-stock-order-items__tooltip {
  display: flex;
  justify-content: center;
}

.table-stock-order-items__wrapper input {
  flex-shrink: 0;
}

.table-stock-order-items__td,
.table-stock-order-items__th {
  hyphens: auto;
}

.table-stock-order-items__td {
  overflow-wrap: anywhere;
}

.table-stock-order-items__td_center {
  text-align: center;
}

.count-shipments {
  width: 38px;
}

.table-stock-order-items__checkbox {
  flex-shrink: 0;
}
</style>
