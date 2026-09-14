<template>
  <YTable
    v-bind="$attrs"
    ref="table"
    class="order-filter-table"
    :data-testid="`${props.dataTestid}-OrderFilterTable`"
    :is-error="props.isFetchError"
    :is-show-vertical-scroll
    @error-handler="emit('unmount-refresh')"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="order-filter-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="order-filter-table__th order-filter-table__cell"
          :data-testid="`${props.dataTestid}-Th-Reset`"
        >
          <div class="order-filter-table__cell-wrapper">
            <YTooltip
              position="top-right"
              :hint="$tt('orderFilter.tooltip.resetLabel')"
              :is-can-show="disabledReset"
            >
              <YButton
                class="order-filter-table__button"
                type="minor"
                :data-testid="`${props.dataTestid}-Button-Reset`"
                :disabled="disabledReset"
                @click="handleResetSelected"
              >
                <YIcon
                  class="order-filter-table__icon"
                  name="reset"
                  :data-testid="`${props.dataTestid}-Icon-Reset`"
                  :height="20"
                  :width="20"
                />
              </YButton>
            </YTooltip>
          </div>
        </YTableTh>

        <YTableTh
          class="order-filter-table__th order-filter-table__cell"
          :data-testid="`${props.dataTestid}-Th-Order`"
        >
          <template v-if="props.typeEntity === OrderTypeEnum.buyer">
            {{ $tt('orderFilter.table.headers.order') }}
          </template>

          <template v-else-if="props.typeEntity === OrderTypeEnum.sclad">
            {{ $tt('orderFilter.table.headers.storage') }}
          </template>
        </YTableTh>

        <YTableTh
          class="order-filter-table__th order-filter-table__cell"
          :data-testid="`${props.dataTestid}-Th-PlaneDate`"
        >
          {{ $tt('orderFilter.table.headers.planeDate') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="order-filter-table__search"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        :placeholder="$tt('orderFilter.table.placeholder.search')"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-if="selectedItems.length"
        class="order-filter-table__row order-filter-table__row-selected"
        :data-testid="`${props.dataTestid}-Row-Selected`"
      >
        <YTableTd
          class="order-filter-table__td order-filter-table__td-selected order-filter-table__td_non-padding"
          colspan="3"
          :data-testid="`${props.dataTestid}-Td-Selected`"
        >
          <div class="order-filter-table__scroll-wrapper">
            <table
              class="order-filter-table__selected-table"
              :data-testid="`${props.dataTestid}-SelectedTable`"
            >
              <tbody class="order-filter-table__selected-tbody">
                <OrderFilterTableRow
                  v-for="item in selectedItems"
                  :key="item.id"
                  :data-testid="`${props.dataTestid}-Row-${item.id}`"
                  :item="item"
                  @unmount-click="unmountDblclick(item.id)"
                  @unmount-select="unmountSelect"
                />
              </tbody>
            </table>
          </div>
        </YTableTd>
      </YTableRow>

      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="order-filter-table__row">
          <YTableTd v-for="i in 3" :key="i" class="order-filter-table__td">
            <YSkeleton class="order-filter-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <OrderFilterTableRow
          v-for="item in unSelecteItems"
          :key="item.id"
          :data-testid="`${props.dataTestid}-Row-${item.id}`"
          :item="item"
          @unmount-click="unmountDblclick(item.id)"
          @unmount-select="unmountSelect"
        />
      </template>

      <YTableRow v-if="isPaginating" class="order-filter-table__row">
        <YTableTd v-for="i in 3" :key="i" class="order-filter-table__td">
          <YSkeleton class="order-filter-table__skeleton" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IOrderFilterTableEmit,
  IOrderFilterTableItem,
  IOrderFilterTableItemWithSelect,
  IOrderFilterTableProps
} from '@/UI/OrderFilter/interface';
import OrderFilterTableRow from '@/UI/OrderFilter/OrderFilterTableRow.vue';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { OrderTypeEnum } from '@pksep/zod-shared';
import { TableNew } from '@pksep/yui';
import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { $tt } from '@/utils/translate';

defineOptions({
  name: 'OrderFilterTable',
  inheritAttrs: false
});

const props = withDefaults(defineProps<IOrderFilterTableProps>(), {
  isFetchError: false,
  isShowVerticalScroll: false,
  typeEntity: OrderTypeEnum.buyer
});
const emit = defineEmits<IOrderFilterTableEmit>();

const tableRef = useTemplateRef<InstanceType<typeof TableNew>>('table');

const disabledReset = computed<boolean>(() => {
  if (state.selectedIds) {
    return state.selectedIds.length === 0;
  }
  return true;
});

const selectedItems = computed<IOrderFilterTableItemWithSelect[]>(() =>
  state.items.filter(item => item.selected)
);
const unSelecteItems = computed<IOrderFilterTableItemWithSelect[]>(() =>
  state.items.filter(item => !item.selected)
);

const state = reactive<{
  selectedIds: number[];
  items: IOrderFilterTableItemWithSelect[];
  searchString: string;
}>({
  selectedIds: [...(props.selectedIds || [])],
  items: [],
  searchString: ''
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value.trim());
};

/**
 * Обновляет выбор без изменения массива родителя и передаёт его снимок странице.
 */
const unmountSelect = (
  item: IOrderFilterTableItemWithSelect,
  isSelected: boolean
): void => {
  // Снятие последней галочки формирует пустой массив, а не сохраняет прежний ID.
  const ids = isSelected
    ? props.isSingle
      ? [item.id]
      : Array.from(new Set([...state.selectedIds, item.id]))
    : state.selectedIds.filter(id => id !== item.id);

  setSelectedIds(ids);
  emit('unmount-select', [...state.selectedIds]);
};

/**
 * Очищает выбор тем же способом, что и снятие отдельных галочек.
 */
const handleResetSelected = (): void => {
  setSelectedIds([]);
  emit('unmount-select', []);
};

const unmountDblclick = (id: number): void => {
  emit('unmount-click', id);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => props.items,
  newItems => {
    setItems(newItems);
  }
);

watch(
  () => props.selectedIds,
  newSelectedIds => {
    setSelectedIds(newSelectedIds);
  }
);

/**
 * Сохраняет выбранные строки при поиске и обновлении страницы заказов.
 */
const setItems = (items: IOrderFilterTableItem[]): void => {
  const selectedIds = new Set(state.selectedIds);
  const incomingIds = new Set(items.map(item => item.id));
  // Выбранный заказ не должен становиться невидимым, продолжая фильтровать запрос.
  const missingSelectedItems = state.items.filter(
    item => selectedIds.has(item.id) && !incomingIds.has(item.id)
  );

  state.items = [...items, ...missingSelectedItems].map(item => ({
    ...item,
    selected: selectedIds.has(item.id)
  }));
};

/**
 * Синхронизирует локальный выбор и строки независимо от обратного обновления props.
 */
const setSelectedIds = (ids?: number[]): void => {
  // Копия исключает изменение входных данных и ранее отправленных запросов.
  state.selectedIds = [...(ids || [])];
  // После снятия выбора убираем сохранённые строки, отсутствующие в текущем поиске.
  setItems(props.items);
};

const setTheadHeight = (): void => {
  if (tableRef.value) {
    const thead = tableRef.value.theadRef;

    if (thead) {
      const height = thead.getBoundingClientRect().height;
      changeStyleProperties(
        {
          '--table-head-height': `${height}px`
        },
        tableRef.value.$el
      );
    }
  }
};

const setTableHieght = (): void => {
  requestAnimationFrame(() => {
    if (tableRef.value) {
      const table = tableRef.value.$el;
      const height = table.getBoundingClientRect().height;

      changeStyleProperties(
        {
          '--table-height': `${height}px`
        },
        table
      );
    }
  });
};

const resizeObserver = new ResizeObserver(() => {
  setTableHieght();
  setTheadHeight();
});

onMounted(() => {
  setSelectedIds(props.selectedIds);
  setTableHieght();
  setTheadHeight();

  window.addEventListener('resize', setTableHieght);

  if (tableRef.value) {
    resizeObserver.observe(tableRef.value.$el);
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', setTableHieght);
});
</script>

<style scoped>
.order-filter-table {
  color: var(--text-primary);
}

th.order-filter-table__th {
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7.5px;
}

.order-filter-table__cell:first-child {
  min-width: 40px;
  width: 40px;
}

.order-filter-table__cell:nth-child(2) {
  width: 158px;
}
.order-filter-table__cell:nth-child(3) {
  width: 80px;
}
.order-filter-table__cell:nth-child(4) {
  width: 80px;
}

.order-filter-table__search {
  width: 100%;
}

:deep(.order-filter-table__selected-table .order-filter-table-row:last-child) {
  border-bottom: none;
}
.order-filter-table__row-selected {
  position: sticky;
  top: var(--table-head-height, 120px);

  background-color: var(--surface-overlay);
}

:deep(tr.order-filter-table__row-selected:hover) {
  background-color: var(--surface-overlay);
}

.order-filter-table__td {
  height: 40px;
}

.order-filter-table:has(.order-filter-table__row-selected)
  :deep(
    .table__body
      > .order-filter-table-row:nth-child(2)
      .order-filter-table-row__td
  ) {
  border-top: none;
}

.order-filter-table__cell-wrapper {
  display: flex;
  justify-content: center;
}

button.order-filter-table__button {
  padding: 5px 6px;
  min-height: auto;
}

.order-filter-table__selected-table {
  width: 100%;
  border: none;
  border-collapse: separate;
  border-spacing: 0;
}

.order-filter-table__scroll-wrapper {
  max-height: max(
    calc(
      (var(--table-height, 100%) - var(--table-head-height, 120px)) / 100 * 30
    ),
    80px
  );

  overflow: auto;
  border-bottom: 0.5px solid var(--border-table);
}

.order-filter-table__scroll-wrapper
  :deep(.order-filter-table-row:last-child .order-filter-table-row__td) {
  border-bottom: none;
}
.order-filter-table__scroll-wrapper::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

.order-filter-table__skeleton {
  min-height: 1lh;
}

.order-filter-table td.order-filter-table__td-selected {
  padding: 0;
  border: none;
  border-top: none;
}
</style>
