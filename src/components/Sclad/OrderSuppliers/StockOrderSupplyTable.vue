<template>
  <YTable class="stock-order-supply-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRow class="stock-order-supply-table__head">
        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_checkbox"
        >
          <div class="stock-order-supply-table__wrapper">
            <YCheckbox
              v-model="state.isTotalSelect"
              class="stock-order-supply-table__checkbox"
              size="small"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_popover"
        />

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_on-storage"
        >
          На складе
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_shipment-from-company"
        >
          Заказано у покупателя
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_min-remaining"
        >
          Мин. остаток
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_shipmet-from-production"
        >
          Заказано на производстве
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_quantity"
        >
          Свое кол-во
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="stock-order-supply-table__search"
        show-history
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="stock-order-supply-table__row"
        @mousedown="handleSelect(!item.isSelected, item)"
      >
        <!-- Состояние выбора -->
        <YTableTd class="stock-order-supply-table__td">
          <div class="stock-order-supply-table__wrapper">
            <YCheckbox
              class="stock-order-supply-table__checkbox"
              size="small"
              v-model="item.isSelected"
              @mousedown.stop
              @change="isSelected => handleSelect(isSelected, item)"
            />
          </div>
        </YTableTd>

        <!-- Действия -->
        <YTableTd
          class="stock-order-supply-table__td"
          @click.stop="togglePopover(item.id, $event)"
          @mousedown.stop
        >
          <div class="stock-order-supply-table__wrapper">
            <YPopover
              :is-show="statePopover.popoverOpen[item.id]"
              class="stock-order-supply-table__popover"
              :options="item.popover"
              @close="closePopover(item.id)"
              @click.stop
            />
          </div>
        </YTableTd>

        <!-- Порядковый номер -->
        <YTableTd class="stock-order-supply-table__td center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="stock-order-supply-table__td center">
          {{ item.designation }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd class="stock-order-supply-table__td"> </YTableTd>

        <!-- Наименование -->
        <YTableTd class="stock-order-supply-table__td link" @mousedown.stop>
          {{ item.name }}
        </YTableTd>

        <!-- На складе -->
        <YTableTd class="stock-order-supply-table__td center">
          {{ item.onStorage }}
        </YTableTd>

        <!-- Заказано у покупателя -->
        <YTableTd class="stock-order-supply-table__td center">
          {{ item.orderedFromCompany }}
        </YTableTd>

        <!-- Мин. остаток -->
        <YTableTd class="stock-order-supply-table__td center">
          {{ item.minRemeining }}
        </YTableTd>

        <!-- Заказано на производстве -->
        <YTableTd class="stock-order-supply-table__td center">
          {{ item.orderedOnProduction }}
        </YTableTd>

        <!-- Свое кол-во -->
        <YTableTd class="stock-order-supply-table__td">
          <YInputNumber
            class="stock-order-supply-table__input minor"
            is-integer=""
            size="small"
            v-model="item.myQuantity"
            @mousedown.stop
            @update:modelValue="handleChangeInput"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IStockOrderSupplyTableProps,
  IStockOrderSupplyTableItem,
  IStockOrderSupplyEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'StockOrderSupplyTable'
});

const { state: statePopover, closePopover, togglePopover } = usePopover();

const props = defineProps<IStockOrderSupplyTableProps>();
const emit = defineEmits<IStockOrderSupplyEmit>();

const selectedIds = computed<number[]>(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const state = reactive<{
  items: IStockOrderSupplyTableItem[];
  isTotalSelect: boolean;
}>({
  items: [],
  isTotalSelect: false
});

/**
 * Обрабатывает скролл таблицы
 * @param event
 */
const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

/**
 * Обрабатывает изменения поиска
 * @param value
 */
const unmountSearch = (value: string): void => emit('unmount-search', value);

/**
 * Обрабатывае выбор элементов в таблице
 */
const unmountSelect = (): void => {
  const selectedItems = state.items
    .filter(item => item.isSelected)
    .map(item => ({ id: item.id, quantity: item.myQuantity }));

  emit('unmount-select', selectedItems);
};

watch(
  () => props.items,
  () => {
    init();
  }
);

const handleChangeInput = (): void => {
  unmountSelect();
};

/**
 * Обрабатывае нажатие на заказы в меню действий
 */
const handleClickOrders = (id: number): void => {
  console.log(id);
};

/**
 * Обрабатывает клик на глобальном выборе
 */
const handleTotalSelect = (): void => {
  state.isTotalSelect = !state.isTotalSelect;

  state.items.forEach(item => (item.isSelected = state.isTotalSelect));

  unmountSelect();
};

/**
 * Обрабатывает изменение состояния выбора у элемента
 * @param isSelected
 * @param item
 */
const handleSelect = (
  isSelected: boolean,
  item: IStockOrderSupplyTableItem
): void => {
  item.isSelected = isSelected;

  setTotalSelect();
  unmountSelect();
};

/**
 * Проверяет и устанавливает состояние глобального чекбокса в зависимости от выбранных элементов
 */
const setTotalSelect = (): void => {
  const isAllSelected = state.items.every(item => item.isSelected);

  state.isTotalSelect = isAllSelected;
};

const getTableItems = (): IStockOrderSupplyTableItem[] => {
  const result = props.items.map<IStockOrderSupplyTableItem>(item => ({
    ...item,
    isSelected: false,
    popover: [
      {
        value: 'Заказы',
        function: () => {
          handleClickOrders(item.id);
        }
      }
    ]
  }));

  return result;
};

/**
 * Инициализирует данные при получение items
 */
const init = (): void => {
  // сохраняем старые выбранные id
  const oldSelectedIds = JSON.parse(JSON.stringify(selectedIds.value));

  // получаем форматированные данные для таблицы
  state.items = getTableItems();

  // если ранее элемент с подобным id был выбран, то устанавливаем ему состояния выбора
  state.items.forEach(item => {
    if (oldSelectedIds.includes(item.id)) {
      item.isSelected = true;
    }
  });

  setTotalSelect();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.stock-order-supply-table__th {
  --th-vertical-padding: 19px;
  line-height: 100%;
}

.stock-order-supply-table__th_checkbox {
  width: 50px;
}

.stock-order-supply-table__th_popover {
  width: 28px;
}

.stock-order-supply-table__th_number {
  width: 65px;
}

.stock-order-supply-table__th_designation,
.stock-order-supply-table__th_image {
  width: 135px;
}

.stock-order-supply-table__th_name {
  width: 220px;
}

.stock-order-supply-table__th_on-storage {
  width: 100px;
}

.stock-order-supply-table__th_shipment-from-company {
  width: 120px;
}

.stock-order-supply-table__th_min-remaining {
  width: 90px;
}

.stock-order-supply-table__th_shipmet-from-production {
  width: 110px;
}

.stock-order-supply-table__th_quantity {
  width: 110px;
}

.stock-order-supply-table__search {
  max-width: 655px;
}

.stock-order-supply-table__row {
}

.stock-order-supply-table__td {
  hyphens: auto;
  word-break: break-all;
}

.stock-order-supply-table__wrapper {
  display: flex;
  justify-content: center;
}

.stock-order-supply-table__checkbox {
}

.stock-order-supply-table__popover {
}

.stock-order-supply-table__input {
  width: 100%;
}
</style>
