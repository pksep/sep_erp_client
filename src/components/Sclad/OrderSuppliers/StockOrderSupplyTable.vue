<template>
  <YTable
    class="stock-order-supply-table"
    :data-testid="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #colspan>
      <col style="width: 26px" />
      <col style="width: 26px" />
      <col style="width: 40px" />
      <col style="width: 95px" />
      <col style="width: 140px" />
      <col style="width: 180px" />
      <col style="width: 80px" />
      <col style="width: 80px" />
      <col style="width: 70px" />
      <col style="width: 80px" />
    </template>

    <template #head>
      <YHeadTableRow
        class="stock-order-supply-table__head"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-Stolbec1-1"
          :data-testid="`${props.dataTestid}-HeadRow-ThCheckbox`"
        >
          <div
            class="stock-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-ThCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="stock-order-supply-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-HeadRow-ThCheckbox-Wrapper-Checkbox`"
              :disabled="isDisabledTotalSelect"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-Stolbec2-2"
          :data-testid="`${props.dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-Element-3"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-Izobrazhenie-4"
          :data-testid="`${props.dataTestid}-HeadRow-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-Oboznachenie-5"
          :data-testid="`${props.dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-Naimenovanie-6"
          :data-testid="`${props.dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-NaSklade-7"
          :data-testid="`${props.dataTestid}-HeadRow-ThOnStorage`"
        >
          На складе
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-ZakazanoUPokupatelya-8"
          :data-testid="`${props.dataTestid}-HeadRow-ShipmentFromCompany`"
        >
          Заказано у покупателя
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-MinOstatok-9"
          :data-testid="`${props.dataTestid}-HeadRow-ThMinRemaining`"
        >
          <YTooltip
            class="stock-order-supply-table__tooltip"
            hint="Минимальный остаток"
            position="top-left"
            :data-testid="`${props.dataTestid}-HeadRow-ThMinRemaining-Tooltip`"
          >
            Мин. остаток
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="stock-order-supply-table__th"
          data-tour-id="StockOrderSupplyTable-Column-ZakazanoNaSklade-10"
          :data-testid="`${props.dataTestid}-HeadRow-ThShipmentFromProduction`"
        >
          Заказано на складе
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="stock-order-supply-table__search"
        data-tour-id="StockOrderSupplyTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="stock-order-supply-table__row"
        :data-testid="`${props.dataTestid}-Row${idx}`"
        @mousedown.left="handleSelect(!item.isSelected, item)"
      >
        <!-- Состояние выбора -->
        <YTableTd
          class="stock-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdCheckbox`"
        >
          <div
            class="stock-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-TdCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="item.isSelected"
              class="stock-order-supply-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-Row${idx}-TdCheckbox-Wrapper-Checkbox`"
              @change="isSelected => handleSelect(isSelected, item)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <!-- Действия -->
        <YTableTd
          class="stock-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdPopover`"
          @click.stop="togglePopover(item.id, $event)"
          @mousedown.stop
        >
          <div
            class="stock-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-TdPopover-Wrapper`"
          >
            <ActionPopover
              class="stock-order-supply-table__popover"
              tooltip="Список заказов"
              :data-testid="`${props.dataTestid}-Row${idx}-TdPopover-Wrapper-Popover`"
              :is-show="statePopover.popoverOpen[item.id]"
              :options="item.popover"
              @click.stop
              @close="closePopover(item.id)"
            />
          </div>
        </YTableTd>

        <!-- Порядковый номер -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdNumber`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd
          class="stock-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-TdImage`"
        >
          <TableImage
            class="stock-order-supply-table__image"
            :ava-alt="item.name"
            :ava-path="item.image"
            :data-testid="`${props.dataTestid}-Row${idx}-TdImage-Wrapper-Image`"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdDesignation`"
        >
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(props.type)"
          class="stock-order-supply-table__td link"
          :data-testid="`${props.dataTestid}-Row${idx}-TdName`"
          @click="handleClickName(item.id)"
          @mousedown.stop
        >
          {{ item.name }}
        </YTableTd>

        <!-- На складе -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdOnStorage`"
        >
          {{ item.onStorage }}
        </YTableTd>

        <!-- Заказано у покупателя -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdOrderedFromCompany`"
        >
          {{ item.orderedFromCompany }}
        </YTableTd>

        <!-- Мин. остаток -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdMinRemeining`"
        >
          {{ item.minRemeining }}
        </YTableTd>

        <!-- Заказано на складе -->
        <YTableTd
          class="stock-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TdOrderedOnProduction`"
        >
          {{ item.orderedOnProduction }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Product`"
          :open="state.isShowProduct"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Cbed`"
          :open="state.isShowCbed"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Detal`"
          :open="state.isShowDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedId"
          :key="state.keyOrders"
          :data-testId="`${props.dataTestid}-Modal-ShipmentsToIzed`"
          :type="EntityTypes[props.type]"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import {
  IStockOrderSupplyTableProps,
  IStockOrderSupplyTableItem,
  IStockOrderSupplyEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import TableImage from '@/UI/TableImage.vue';
import { EntityTypes } from '@pksep/zod-shared';
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'StockOrderSupplyTable'
});

const { state: statePopover, closePopover, togglePopover } = usePopover();

const props = withDefaults(defineProps<IStockOrderSupplyTableProps>(), {
  dataTestid: 'StockOrderSupplyTable'
});
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const emit = defineEmits<IStockOrderSupplyEmit>();

const selectedIds = computed<number[]>(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const isDisabledTotalSelect = computed(() => state.items.length === 0);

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
  if (!canViewCatalogEntity(props.type)) return;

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
  let isAllSelected = state.items.length === 0 ? false : true;
  if (isAllSelected) isAllSelected = state.items.every(item => item.isSelected);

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
        value: 'Список заказов',
        permission: ORDERS_LIST_VIEW_POLICY,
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
}

.stock-order-supply-table .stock-order-supply-table__tooltip {
  width: auto;
}

.stock-order-supply-table__search {
  max-width: 655px;
}

.stock-order-supply-table__td {
  --td-vertical-padding: 11px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.stock-order-supply-table__wrapper {
  display: flex;
  justify-content: center;
}

.stock-order-supply-table__input {
  width: 100%;
}
.stock-order-supply-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}
</style>
