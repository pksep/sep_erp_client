<template>
  <YTable class="order-filter-table" :is-show-vertical-scroll>
    <template #head>
      <YHeadTableRow class="order-filter-table__head-row">
        <YTableTh class="order-filter-table__th order-filter-table__cell">
          <div class="order-filter-table__cell-wrapper">
            <YTooltip position="top-right" hint="Сначала нужно выбрать позицию">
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
          {{ $t('orderFilterTable.table.headers.order') }}
        </YTableTh>

        <YTableTh class="order-filter-table__th order-filter-table__cell">
          {{ $t('orderFilterTable.table.headers.urgentDate') }}
        </YTableTh>

        <YTableTh class="order-filter-table__th order-filter-table__cell">
          {{ $t('orderFilterTable.table.headers.planeDate') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="order-filter-table__search"
      />
    </template>

    <template #group-body>
      <tbody>
        <OrderFilterTableRow
          v-for="item in selectedItems"
          :key="item.id"
          :item="item"
          @unmount-select="unmountSelect"
        />
      </tbody>
      <YTableRow
        v-if="selectedItems.length"
        class="order-filter-table__row order-filter-table__row-selected"
      >
        <YTableTd
          class="order-filter-table__td order-filter-table__td-selected order-filter-table__td_non-padding"
        >
          <div class="order-filter-table__scroll-wrapper">
            <table class="order-filter-table__selected-table">
              <tbody class="order-filter-table__selected-tbody">
                <!-- <YTableRow
                  v-for="item in selectedItems"
                  :key="item.id"
                  class="order-filter-table__row order-filter-table__row_selected"
                >
                  <YTableTd
                    class="order-filter-table__td order-filter-table__cell order-filter-table__td_selected"
                  >
                    <div class="order-filter-table__cell-wrapper">
                      <YCheckbox
                        size="small"
                        v-model="item.selected"
                        class="order-filter-table__checkbox"
                        @change="
                          (isSelected: boolean) =>
                            handleSelect(item, isSelected)
                        "
                      />
                    </div>
                  </YTableTd>

                  <YTableTd
                    class="order-filter-table__td order-filter-table__cell"
                  >
                    {{ item.name }}
                  </YTableTd>

                  <YTableTd
                    class="order-filter-table__td order-filter-table__cell"
                  >
                    <template v-if="item.urgentDate">
                      {{ new Date(item.urgentDate).toLocaleDateString() }}
                    </template>
                  </YTableTd>

                  <YTableTd
                    class="order-filter-table__td order-filter-table__cell"
                  >
                    <template v-if="item.planeDate">
                      {{ new Date(item.planeDate).toLocaleDateString() }}
                    </template>
                  </YTableTd>
                </YTableRow> -->

                <OrderFilterTableRow
                  v-for="item in selectedItems"
                  :key="item.id"
                  :item="item"
                  @unmount-select="unmountSelect"
                />
              </tbody>
            </table>
          </div>
        </YTableTd>
      </YTableRow>
      <!-- 
      <YTableRow
        v-for="item in unSelecteItems"
        :key="item.id"
        class="order-filter-table__row"
      >
        <YTableTd class="order-filter-table__td order-filter-table__cell">
          <div class="order-filter-table__cell-wrapper">
            <YCheckbox
              size="small"
              v-model="item.selected"
              class="order-filter-table__checkbox"
              @change="(isSelected: boolean) => handleSelect(item, isSelected)"
            />
          </div>
        </YTableTd>

        <YTableTd class="order-filter-table__td order-filter-table__cell">
          {{ item.name }}
        </YTableTd>

        <YTableTd class="order-filter-table__td order-filter-table__cell">
          <template v-if="item.urgentDate">
            {{ new Date(item.urgentDate).toLocaleDateString() }}
          </template>
        </YTableTd>

        <YTableTd class="order-filter-table__td order-filter-table__cell">
          <template v-if="item.planeDate">
            {{ new Date(item.planeDate).toLocaleDateString() }}
          </template>
        </YTableTd>
      </YTableRow> -->

      <OrderFilterTableRow
        v-for="item in unSelecteItems"
        :key="item.id"
        :item="item"
        @unmount-select="unmountSelect"
      />
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IOrderFilterTableEmit,
  IOrderFilterTableItem,
  IOrderFilterTableItemWithSelect,
  IOrderFilterTableProps
} from '@/UI/OrderFilterTable/interface';
import OrderFilterTableRow from '@/UI/OrderFilterTable/OrderFilterTableRow.vue';
import { debounce } from 'lodash';
import { computed, onMounted, reactive, toRaw, watch } from 'vue';

defineOptions({
  name: 'OrderFilterTable'
});

const props = withDefaults(defineProps<IOrderFilterTableProps>(), {
  isShowVerticalScroll: false
});

const emit = defineEmits<IOrderFilterTableEmit>();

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

const unmountSelect = (
  item: IOrderFilterTableItemWithSelect,
  isSelected: boolean
): void => {
  if (state.selectedIds) {
    if (isSelected) {
      state.selectedIds.push(item.id);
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

const setItems = (items: IOrderFilterTableItem[]): void => {
  state.items = items.map(item => ({
    ...item,
    selected: state.selectedIds.includes(item.id)
  }));
};
const setSelectedIds = (ids?: number[]): void => {
  state.selectedIds = ids || [];
};

onMounted(() => {
  setSelectedIds(props.selectedIds);
  setItems(props.items);
});
</script>

<style scoped>
.order-filter-table {
  color: var(--black3);
}

.order-filter-table__head-row {
}

th.order-filter-table__th {
  line-height: normal;
  --th-vertical-padding: 7px;
  --th-horizontal-padding: 7.5px;
}

.order-filter-table__cell:first-child {
  min-width: 50px;
  width: 50px;
}

.order-filter-table__cell:nth-child(2) {
  width: 160px;
}
.order-filter-table__cell:nth-child(3) {
  width: 120px;
}
.order-filter-table__cell:nth-child(4) {
  width: 100px;
}

.order-filter-table__search {
  width: 100%;
}

:deep(.order-filter-table__selected-table .order-filter-table-row:last-child) {
  border-bottom: none;
}
.order-filter-table__row-selected {
  position: sticky;
  top: 0;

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
}

.order-filter-table__scroll-wrapper {
  max-height: max(calc(var(--table-body-max-height) / 100 * 30), 80px);

  overflow: auto;
  border-bottom: 1px solid var(--border-grey);
}
.order-filter-table__scroll-wrapper::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}
</style>
