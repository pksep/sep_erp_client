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
          <YTooltip
            class="stock-order-supply-table__tooltip"
            hint="Минимальный остаток"
            position="top-left"
          >
            Мин. остаток
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th stock-order-supply-table__th_shipmet-from-production"
        >
          Заказано на производстве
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
        @mousedown.left="handleSelect(!item.isSelected, item)"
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
              tooltip="Заказы"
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
        <YTableTd class="stock-order-supply-table__td">
          <div class="stock-order-supply-table__wrapper">
            <img
              v-if="item.image"
              :src="PATH_TO_FILE_CDN + item.image"
              :alt="item.name"
              class="stock-order-supply-table__image"
            />
            <img
              v-else
              class="stock-order-supply-table__image"
              src="@/assets/img/not_fount_img.jpg"
              :alt="item.name"
            />
          </div>
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="stock-order-supply-table__td link"
          @mousedown.stop
          @click="handleClickName(item.id)"
        >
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
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          v-if="state.isShowProduct && state.selectedId"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          v-if="state.isShowCbed && state.selectedId"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          v-if="state.isShowDetal && state.selectedId"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedId"
          :key="state.keyOrders"
          :type
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import {
  IStockOrderSupplyTableProps,
  IStockOrderSupplyTableItem,
  IStockOrderSupplyEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { EntityTypes } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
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
  selectedId: number | null;
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowDetal: boolean;
  isShowOrders: boolean;
  keyOrders: number | null;
}>({
  items: [],
  isTotalSelect: false,
  selectedId: null,
  isShowCbed: false,
  isShowDetal: false,
  isShowProduct: false,
  isShowOrders: false,
  keyOrders: null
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
    .map(item => item.id);

  emit('unmount-select', selectedItems);
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowCbed = false;
  state.isShowDetal = false;
  state.isShowProduct = false;
  state.selectedId = 0;
};

watch([() => props.items, () => props.hidedIds], () => {
  init();
});

/**
 * Обрабатывае нажатие на заказы в меню действий
 */
const handleClickOrders = (id: number): void => {
  state.selectedId = id;
  state.isShowOrders = true;
  state.keyOrders = random(1, 999);
};

/**
 * Обрабатывает клик по наименованию, открывает модальное окно с краткой информацией
 * @param id
 */
const handleClickName = (id: number): void => {
  state.selectedId = id;

  switch (props.type) {
    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;
    case EntityTypes.product:
      state.isShowProduct = true;
      break;
    case EntityTypes.detal:
    case EntityTypes.material:
      state.isShowDetal = true;
      break;
  }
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
  const sorted = props.hidedIds
    ? props.items.filter(item => !props.hidedIds.includes(item.id))
    : props.items;

  const result = sorted.map<IStockOrderSupplyTableItem>(item => ({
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
  height: 66px;
  --th-horizontal-padding: 3px;
  line-height: 100%;
}

.stock-order-supply-table .stock-order-supply-table__tooltip {
  width: auto;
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

.stock-order-supply-table__td {
  --td-vertical-padding: 11px;
  hyphens: auto;
}

.stock-order-supply-table__wrapper {
  display: flex;
  justify-content: center;
}

.stock-order-supply-table__input {
  width: 100%;
}
.stock-order-supply-table__image {
  width: 85px;
  height: 76px;
  border-radius: 5px;
}
</style>
