<template>
  <YTableNew
    v-bind="$attrs"
    ref="table"
    class="order-filter-table"
    :is-show-vertical-scroll
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRowNew class="order-filter-table__head-row">
        <YTableTh class="order-filter-table__th order-filter-table__cell">
          <div class="order-filter-table__cell-wrapper">
            <YTooltip
              position="top-right"
              :is-can-show="disabledReset"
              :hint="resetHintLabel"
            >
              <YButton
                type="minor"
                :disabled="disabledReset"
                class="order-filter-table__button"
                @click="handleResetSelected"
              >
                <YIcon
                  name="reset"
                  :width="20"
                  :height="20"
                  class="order-filter-table__icon"
                />
              </YButton>
            </YTooltip>
          </div>
        </YTableTh>

        <YTableTh class="order-filter-table__th order-filter-table__cell">
          <template v-if="props.typeEntity === OrderTypeEnum.buyer">
            {{ $t('orderFilter.table.headers.order') }}
          </template>

          <template v-else-if="props.typeEntity === OrderTypeEnum.sclad">
            {{ $t('orderFilter.table.headers.storage') }}
          </template>
        </YTableTh>

        <YTableTh class="order-filter-table__th order-filter-table__cell">
          {{ $t('orderFilter.table.headers.urgentDate') }}
        </YTableTh>

        <YTableTh class="order-filter-table__th order-filter-table__cell">
          {{ $t('orderFilter.table.headers.planeDate') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        :placeholder="placeholderSearch"
        class="order-filter-table__search"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-if="selectedItems.length"
        class="order-filter-table__row order-filter-table__row-selected"
      >
        <YTableTd
          colspan="4"
          class="order-filter-table__td order-filter-table__td-selected order-filter-table__td_non-padding"
        >
          <div class="order-filter-table__scroll-wrapper">
            <table class="order-filter-table__selected-table">
              <tbody class="order-filter-table__selected-tbody">
                <OrderFilterTableRow
                  v-for="item in selectedItems"
                  :key="item.id"
                  :item="item"
                  @unmount-select="unmountSelect"
                  @click="unmountClick"
                />
              </tbody>
            </table>
          </div>
        </YTableTd>
      </YTableRowNew>

      <OrderFilterTableRow
        v-for="item in unSelecteItems"
        :key="item.id"
        :item="item"
        @unmount-select="unmountSelect"
        @click="unmountClick"
      />
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import useTransate from '@/extensions/use-translate';
import {
  IOrderFilterTableEmit,
  IOrderFilterTableItem,
  IOrderFilterTableItemWithSelect,
  IOrderFilterTableProps
} from '@/UI/OrderFilter/interface';
import OrderFilterTableRow from '@/UI/OrderFilter/OrderFilterTableRow.vue';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { OrderTypeEnum } from '@sep-erp-server/zod-shared';
import { debounce } from 'lodash';
import { TableNew } from 'sep-yui';
import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  toRaw,
  useTemplateRef,
  watch
} from 'vue';

defineOptions({
  name: 'OrderFilterTable',
  inheritAttrs: false
});

const { $tt } = useTransate();

const props = withDefaults(defineProps<IOrderFilterTableProps>(), {
  isShowVerticalScroll: false,
  typeEntity: OrderTypeEnum.buyer
});
const emit = defineEmits<IOrderFilterTableEmit>();

const tableRef = useTemplateRef<InstanceType<typeof TableNew>>('table');

const disabledReset = computed(() => {
  if (state.selectedIds) {
    return state.selectedIds.length === 0;
  }
  return true;
});

const selectedItems = computed(() => state.items.filter(item => item.selected));
const unSelecteItems = computed(() =>
  state.items.filter(item => !item.selected)
);
const resetHintLabel = computed(() => $tt('orderFilter.tooltip.resetLabel'));
const placeholderSearch = computed(() =>
  $tt('orderFilter.table.placeholder.search')
);

const state = reactive<{
  selectedIds: number[];
  items: IOrderFilterTableItemWithSelect[];
  searchString: string;
}>({
  selectedIds: props.selectedIds || [],
  items: [],
  searchString: ''
});

const unmountSearch = debounce(() => {
  emit('unmount-search', state.searchString.trim());
}, 300);

const unmountSelect = (
  item: IOrderFilterTableItemWithSelect,
  isSelected: boolean
): void => {
  if (state.selectedIds) {
    if (isSelected) {
      if (props.isSingle) {
        state.selectedIds = [item.id];
      } else {
        state.selectedIds.push(item.id);
      }
    } else {
      state.selectedIds = state.selectedIds.filter(id => id !== item.id);
    }
  } else {
    state.selectedIds = [item.id];
  }

  const cloned = structuredClone(toRaw(state.selectedIds));

  emit('unmount-select', cloned);
};

const handleResetSelected = (): void => {
  state.selectedIds = [];
  state.items.forEach(item => {
    item.selected = false;
  });
  emit('unmount-select', []);
};

const unmountClick = (id: number): void => {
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

watch(
  () => state.searchString,
  () => {
    unmountSearch();
  }
);

const setItems = (items: IOrderFilterTableItem[]): void => {
  state.items = items.map(item => ({
    ...item,
    selected: state.selectedIds.includes(item.id)
  }));
};

const setSelectedIds = (ids?: number[]): void => {
  state.selectedIds = ids || [];

  state.items = state.items.map(item => {
    item.selected = state.selectedIds.includes(item.id);

    return item;
  });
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
  setItems(props.items);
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
  color: var(--black3);
}

th.order-filter-table__th {
  line-height: 17px;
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

  background-color: var(--white);
}

.order-filter-table__td.order-filter-table__td_non-padding {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
}

.order-filter-table__td.order-filter-table__td_non-padding > * {
  --td-vertical-padding: 11.5px;
  --td-horizontal-padding: 8px;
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
  border-bottom: 0.5px solid var(--border-grey);
}

.order-filter-table__scroll-wrapper
  :deep(.order-filter-table-row:last-child .order-filter-table-row__td) {
  border-bottom: none;
}
.order-filter-table__scroll-wrapper::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}
</style>
