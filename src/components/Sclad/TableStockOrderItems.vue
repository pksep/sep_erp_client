<template>
  <YTableNew class="table-stock-order-items">
    <template #colspan>
      <colgroup class="table-stock-order-items__clogroup">
        <col
          v-if="isEdit"
          class="table-stock-order-items__col table-stock-order-items__col_edit"
        />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
      </colgroup>
    </template>

    <template #head>
      <YHeadTableRowNew class="table-stock-order-items__head-row">
        <YTableTh v-if="isEdit" class="table-stock-order-items__th">
          <div class="table-stock-order-items__wrapper">
            <YCheckbox
              size="small"
              v-model="state.isAllSelected"
              :disabled="isAllSelectedDisable"
              class="table-stock-order-items__checkbox"
              @change="isSelected => handleAllSelect(isSelected)"
            />
          </div>
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.complectTable.headers.number') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.complectTable.headers.designation') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.complectTable.headers.name') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.complectTable.headers.status') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.complectTable.headers.numberInOrder') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.complectTable.headers.numberDone') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="item in items"
        :key="item.id"
        class="table-stock-order-items__row"
      >
        <YTableTd v-if="isEdit" class="table-stock-order-items__td">
          <div class="table-stock-order-items__wrapper">
            <YTooltip
              :is-can-show="item.ban"
              class="table-stock-order-items__tooltip"
              position="top-left"
              :hint="selectTooltipHint"
            >
              <YCheckbox
                :disabled="item.ban"
                v-model="item.isSelected"
                size="small"
                class="table-stock-order-items__checkbox"
                @change="isSelected => handleSelect(item.id, isSelected)"
              />
            </YTooltip>
          </div>
        </YTableTd>

        <YTableTd class="table-stock-order-items__td">
          {{ numberOrder + '_' + item.id }}
        </YTableTd>

        <YTableTd class="table-stock-order-items__td">
          <template v-if="item.detal">
            {{ item.detal?.designation }}
          </template>

          <template v-else-if="item.product">
            {{ item.detal?.designation }}
          </template>

          <template v-else-if="item.cbed">
            {{ item.detal?.designation }}
          </template>
        </YTableTd>

        <YTableTd class="table-stock-order-items__td">
          <template v-if="item.detal">
            {{ item.detal?.name }}
          </template>

          <template v-else-if="item.product">
            {{ item.detal?.name }}
          </template>

          <template v-else-if="item.cbed">
            {{ item.detal?.name }}
          </template>
        </YTableTd>

        <YTableTd class="table-stock-order-items__td">
          <YBadges
            class="table-stock-order-items__badges"
            :text="item.statusLabel"
            :type="item.statusBadgesType"
          />
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td table-stock-order-items__td_center"
        >
          {{ item.count_shipments }}
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td table-stock-order-items__td_center"
        >
          {{ item.count_create }}
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  IComputedTableStockOrderItem,
  ITableStockOrderItemsEmit,
  ITableStockOrderItemsPros,
  TTableStockOrderItemBadgesType,
  TTableStockOrderItemType
} from '@/components/Sclad/interfaces/interfaces';
import {
  ComponentInternalInstance,
  computed,
  getCurrentInstance,
  nextTick,
  onMounted,
  reactive,
  watch
} from 'vue';
import { ITableStockOrderItem } from '@/components/Sclad/interfaces/interfaces';

defineOptions({
  name: 'TableStockOrderItems'
});

const props = withDefaults(defineProps<ITableStockOrderItemsPros>(), {
  isEdit: false
});

const emit = defineEmits<ITableStockOrderItemsEmit>();

const items = computed<IComputedTableStockOrderItem[]>(() =>
  state.items.map<IComputedTableStockOrderItem>(item => {
    let statusLabel: 'Готово' | 'Заказано' | 'В архиве' = 'Заказано';
    let statusBadgesType: TTableStockOrderItemBadgesType = 'orange';

    switch (item.status) {
      case 'archive':
        statusLabel = 'В архиве';
        statusBadgesType = 'pink';
        break;

      case 'ready':
        statusLabel = 'Готово';
        statusBadgesType = 'green';
        break;

      case 'ordered':
        statusLabel = 'Заказано';
        statusBadgesType = 'orange';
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
  const isAllBanItems = items.value.every(item => item.ban);

  return isAllBanItems;
});

const selectTooltipHint = computed(() =>
  $tt('stockOrder.complectTable.selectDiabled')
);

const state = reactive<{
  items: ITableStockOrderItem[];
  isAllSelected: boolean;
  instance: ComponentInternalInstance;
}>({
  items: [],
  isAllSelected: false,
  instance: getCurrentInstance()
});

const unmountSelect = (): void => {
  const selectedItemIds = state.items
    .filter(item => item.isSelected)
    .map(item => item.id);

  emit('unmount-select', selectedItemIds);
};

const handleSelect = (id: number, isSelected: boolean): void => {
  const item = state.items.find(item => item.id === id);

  if (item) {
    item.isSelected = isSelected;

    setIsAllSelected();
    unmountSelect();
  }
};

const handleAllSelect = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;

  setAllItemsSelected(isSelected);
  unmountSelect();
};

watch(
  () => props.items,
  () => setItems()
);

watch(
  () => props.isEdit,
  () => {
    if (!props.isEdit) reset();
  }
);

const $tt = state.instance.appContext.config.globalProperties.$tt;

const setItems = (): void => {
  let cloned = props.items;

  cloned = cloned.sort((a, b) => {
    const aBan = a.ban ?? false;
    const bBan = b.ban ?? false;

    if (aBan === bBan) return 0;
    return aBan ? 1 : -1;
  });

  state.items = cloned.map<ITableStockOrderItem>(item => {
    let type: TTableStockOrderItemType = 'ordered';

    type = item.count_shipments <= item.count_create ? 'ready' : type;

    type = item.ban ? 'archive' : type;
    setIsAllSelected();
    return {
      isSelected: false,
      status: type,
      ...item
    };
  });
};

const setAllItemsSelected = (isSelected: boolean): void => {
  state.items.forEach(item => {
    if (!item.ban) {
      item.isSelected = isSelected;
    }
  });
};

const reset = (): void => {
  setItems();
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

onMounted(() => {
  setItems();
});
</script>

<style scoped>
.table-stock-order-items {
  width: 100%;
}
.table-stock-order-items__head-row {
}

.table-stock-order-items .table-stock-order-items__th {
  line-height: 100%;
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 8px;
  word-break: break-all;
}

.table-stock-order-items__wrapper {
  display: flex;
  justify-content: center;
}

.table-stock-order-items__checkbox {
}

.table-stock-order-items__row {
}

.table-stock-order-items__td:nth-child(1),
.table-stock-order-items__td:nth-child(2),
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(2),
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(3) {
  word-break: break-all;
}
.table-stock-order-items__td_center {
  text-align: center;
}

.table-stock-order-items {
}
.table-stock-order-items__clogroup {
}

.table-stock-order-items__col:nth-child(1) {
  width: 115px;
}

.table-stock-order-items__col:nth-child(2) {
  width: 100px;
}

.table-stock-order-items__col:nth-child(3) {
  width: 225px;
}

.table-stock-order-items__col:nth-child(4) {
  width: 100px;
}

.table-stock-order-items__col:nth-child(5) {
  width: 80px;
}

.table-stock-order-items__col:nth-child(6) {
  width: 80px;
}

.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(1) {
  width: 50px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(2) {
  width: 73px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(3) {
  width: 100px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(4) {
  width: 215px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(5) {
  width: 100px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(6) {
  width: 80px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(7) {
  width: 80px;
}
</style>
