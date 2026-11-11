<template>
  <YTable
    class="deficit-izd-table"
    :data-testid
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="deficit-izd-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="deficit-izd-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="deficit-izd-table__checkbox"
              data-tour-id="DeficitIzd-HeadRow-CheckAllCheckbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-TotalCheckbox-Wrapper-Checkbox`"
              :disabled="isTotalSelectDiable"
              @change="handleChangeAllSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_popover"
          data-tour-id="DeficitIzd-HeadRow-Popover"
          :data-testid="`${dataTestid}-HeadRow-Actions`"
        />

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_number"
          data-tour-id="DeficitIzd-HeadRow-Number"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('number')
          }"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_designation"
          data-tour-id="DeficitIzdTable-Designation"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('designation')
          }"
          :data-testid="`${dataTestid}-HeadRow-Designation`"
        >
          {{ $tt('deficit.izd.table.headers.designation') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_article"
          data-tour-id="DeficitIzd-HeadRow-Article"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('article')
          }"
          :data-testid="`${dataTestid}-HeadRow-Article`"
        >
          {{ $tt('deficit.izd.table.headers.article') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_name"
          data-tour-id="DeficitIzdTable-Name"
          :class="{
            'deficit-izd-table__th_selected': props.selectedColumns.has('name')
          }"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          {{ $tt('deficit.izd.table.headers.name') }}
        </YTableTh>

        <TableThSort
          v-model="
            state.sortedThColumns[
              ProductionPlanSortField.warehouseReadinessDate
            ].sortDesc
          "
          class="deficit-izd-table__th deficit-izd-table__th_date-plane-ready"
          data-tour-id="DeficitIzdTable-DateReady"
          :class="{
            'deficit-izd-table__th_selected': props.selectedColumns.has(
              'warehouseReadinessDate'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-datePlaneReady`"
          :disabled="isLoading || isPaginating"
          @unmount-change="handleChangeSortTh"
        >
          Дата требуемой готовности склада
        </TableThSort>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_date-plane"
          data-tour-id="DeficitIzdTable-DateShipment"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('shipmentDate')
          }"
          :data-testid="`${dataTestid}-HeadRow-datePlane`"
        >
          {{ $tt('deficit.izd.table.headers.datePlane') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_deficit"
          data-tour-id="DeficitIzdTable-Deficit"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('deficit')
          }"
          :data-testid="`${dataTestid}-HeadRow-Deficit`"
        >
          {{ $tt('deficit.izd.table.headers.deficit') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_order-demand"
          data-tour-id="DeficitIzdTable-Demand"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('orderDemand')
          }"
          :data-testid="`${dataTestid}-HeadRow-OrderDemand`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-OrderDemand-Tooltip`"
            :hint="$tt('deficit.izd.table.tooltip.orderDemand')"
          >
            {{ $tt('deficit.izd.table.headers.orderDemand') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_balance"
          data-tour-id="DeficitIzdTable-Remaining"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('remaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-Balance`"
        >
          {{ $tt('deficit.izd.table.headers.balance') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_status"
          data-tour-id="DeficitIzdTable-Status"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('status')
          }"
          :data-testid="`${dataTestid}-HeadRow-Status`"
        >
          {{ $tt('deficit.izd.table.headers.status') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_min-balance"
          data-tour-id="DeficitIzdTable-MinRemaining"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('minRemaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-MinBalance`"
        >
          {{ $tt('deficit.izd.table.headers.minBalance') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_recommended-balance"
          data-tour-id="DeficitIzdTable-RecommendedRemaining"
          :class="{
            'deficit-izd-table__th_selected': props.selectedColumns.has(
              'recommendedRemaining'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-ReccomendendBalance`"
        >
          {{ $tt('deficit.izd.table.headers.recommendedBalance') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_standart-time-per-unit"
          data-tour-id="DeficitIzdTable-TimeNorm"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('timeNorm')
          }"
          :data-testid="`${dataTestid}-HeadRow-StandartTimePerUnit`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-StandartTimePerUnit-Tooltip`"
            :hint="$tt('deficit.izd.table.headers.standartTimePerUnit')"
          >
            {{ $tt('deficit.izd.table.headers.standartTimePerUnit') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_count"
          data-tour-id="DeficitIzdTable-Quantity"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('ownQuantity')
          }"
          :data-testid="`${dataTestid}-HeadRow-Count`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-Count-Tooltip`"
            :hint="$tt('deficit.izd.table.tooltip.count')"
          >
            {{ $tt('deficit.izd.table.headers.count') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_order-from-production"
          data-tour-id="DeficitIzdTable-OrderByProduction"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('ordered')
          }"
          :data-testid="`${dataTestid}-HeadRow-OrderFromProduction`"
        >
          {{ $tt('deficit.izd.table.headers.orderFromProduction') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th deficit-izd-table__th_real-balance"
          data-tour-id="DeficitIzdTable-RealRemaining"
          :class="{
            'deficit-izd-table__th_selected':
              props.selectedColumns.has('realRemaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-RealBalance`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-RealBalance-Tooltip`"
            :hint="$tt('deficit.izd.table.tooltip.realBalance')"
          >
            {{ $tt('deficit.izd.table.headers.realBalance') }}
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.seartchString"
        class="deficit-izd-table__search"
        data-tour-id="DeficitIzd-Search"
        show-history
        :data-testid="`${dataTestid}-Search`"
        :placeholder="$tt('deficit.izd.table.search.placeholder')"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="deficit-izd-table__row">
          <YTableTd v-for="i in 18" :key="i" class="deficit-izd-table__td">
            <YSkeleton class="deficit-izd-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(product, idx) in state.products"
          :key="product.id"
          class="deficit-izd-table__row"
          :data-testid="`${dataTestid}-Row`"
          @mousedown="handleChangeSelectProduct(!product.isSelect, product)"
        >
          <YTableTd
            class="deficit-izd-table__td"
            :data-testid="`${dataTestid}-Row-Checkbox`"
          >
            <div
              class="deficit-izd-table__wrapper"
              :data-testid="`${dataTestid}-Row-Checkbox-Wrapper`"
            >
              <YCheckbox
                v-model="product.isSelect"
                class="deficit-izd-table__chekbox"
                size="small"
                :data-testid="`${dataTestid}-Row-Checkbox-Wrapper-Checkbox`"
                @change="
                  isSelect => handleChangeSelectProduct(isSelect, product)
                "
                @mousedown.stop
              />
            </div>
          </YTableTd>

          <YTableTd
            class="deficit-izd-table__td"
            :data-testid="`${dataTestid}-Row-Actions`"
            @click.stop="togglePopover(product.id)"
            @mousedown.stop
          >
            <div class="center_block">
              <ActionPopover
                class="deficit-izd-table__popover"
                :data-testid="`${dataTestid}-Row-Actions-Popover`"
                :is-show="statePopover.popoverOpen[product.id]"
                :options="product.popoverOptions"
                :tooltip="$tt('deficit.izd.table.tooltip.orderNote')"
                @close="closePopover(product.id)"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :data-testid="`${dataTestid}-Row-Number`"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="deficit-izd-table__td"
            :class="{
              color_red: !product.shipment
            }"
            :data-testid="`${dataTestid}-Row-Designation`"
          >
            {{ product.designation }}
          </YTableTd>

          <!-- Артикул -->
          <YTableTd
            class="deficit-izd-table__td"
            :data-testid="`${dataTestid}-Row-Article`"
          >
            {{ product.articl }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
            class="deficit-izd-table__td deficit-izd-table__td_link"
            :data-testid="`${dataTestid}-Row-Name`"
            @click="handleClickOnName(product.id)"
            @mousedown.stop
          >
            <TableNameCell
              :attention="product?.attention"
              :description="product?.description"
              :discontinued="product?.discontinued"
              :is-ordered-by-stock-order="product?.isOrderedByStockOrder"
            >
              {{ product.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Дата требуемой готовности склада -->
          <YTableTd
            class="deficit-izd-table__td center"
            :class="{
              'deficit-izd-table__td_warehouse-readiness-date_attention':
                isWarehouseReadinessDateNeedsAttention(
                  product.datePlaneReadyStorage,
                  true
                )
            }"
            :data-testid="`${dataTestid}-Row-DatePlaneReady`"
          >
            {{ product.datePlaneReadyStorage }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="deficit-izd-table__td center"
            :data-testid="`${dataTestid}-Row-DateShipments`"
          >
            {{ product.datePlane }}
          </YTableTd>

          <!-- Дефицит -->
          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :class="{ 'deficit-izd-table__td_deficit': product.isDeficit }"
            :data-testid="`${dataTestid}-Row-Deficit`"
          >
            {{ product.deficit }}
          </YTableTd>

          <!-- Потребность по заказам покупателя -->
          <YTableTd
            v-permission-disabled="ORDERS_LIST_VIEW_POLICY"
            class="deficit-izd-table__td deficit-izd-table__td_center deficit-izd-table__td_link"
            :data-testid="`${dataTestid}-Row-Demand`"
            @click="handleClickOnDemand(product)"
            @mousedown.stop
          >
            <span
              class="deficit-izd-table__link deficit-izd-table__link_center"
              :data-testid="`${dataTestid}-Row-Demand-Link`"
            >
              {{ product.shipments_kolvo }}
            </span>
          </YTableTd>

          <!-- Остаток -->
          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :data-testid="`${dataTestid}-Row-Quantity`"
          >
            {{ product.quantity }}
          </YTableTd>

          <!-- Статус -->
          <YTableTd
            class="deficit-izd-table__td"
            :data-testid="`${dataTestid}-Row-Status`"
          >
            <div class="deficit-izd-table__wrapper">
              <YBadges
                v-if="product.shipment?.status"
                class="deficit-izd-table__badges"
                disabled
                :data-testid="`${dataTestid}-Row-Status-Badges`"
                :text="product.status"
                :type="product.statusColor"
              />
            </div>
          </YTableTd>

          <!-- Мин. остаток -->
          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :data-testid="`${dataTestid}-Row-MinBalance`"
          >
            {{ product.min_remaining }}
          </YTableTd>

          <!-- Рек. остаток -->
          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :data-testid="`${dataTestid}-Row-RecBalance`"
          >
            {{ product.recommendedBalance }}
          </YTableTd>

          <!-- Норма времени на одну единицу -->
          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :data-testid="`${dataTestid}-Row-Norm`"
          >
            {{ getTimeFromHour(+product.parametrs?.[0]?.znach) }}
          </YTableTd>

          <!-- СВОЕ -->
          <YTableTd
            class="deficit-izd-table__td"
            :data-testid="`${dataTestid}-Row-MyQuantity`"
          >
            <YInputNumber
              v-model="product.myQuantity"
              class="deficit-izd-table__input secondary"
              size="small"
              is-integer
              :data-testid="`${dataTestid}-Row-MyQuantity-Input`"
              @mousedown.stop
              @update:modelValue="value => handleInputCount(product, value)"
            />
          </YTableTd>

          <!-- Заказано на складе -->
          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :data-testid="`${dataTestid}-Row-ProductionOrdered`"
          >
            {{ product.production_ordered }}
          </YTableTd>

          <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
          <YTableTd
            class="deficit-izd-table__td deficit-izd-table__td_center"
            :class="{
              'deficit-izd-table__td_deficit': product.isActualDeficit
            }"
            :data-testid="`${dataTestid}-Row-RealBalance`"
          >
            {{
              product.production_ordered +
              product.quantity -
              product.shipments_kolvo
            }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-if="isPaginating" class="deficit-izd-table__row">
        <YTableTd v-for="i in 17" :key="i" class="deficit-izd-table__td">
          <YSkeleton class="deficit-izd-table__skeleton" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import {
  IDeficitIzdTableEmit,
  IDeficitIzdTableProps,
  IProductDeficitWithProps,
  TProductDeficitStatus
} from '@/components/Sclad/DeficitIzd/interface/interface';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import {
  ModelProductDeficit,
  ProductionPlanSortField,
  statusWorkingsDeficit
} from '@pksep/zod-shared';

import { computed, onMounted, reactive, watch } from 'vue';
import { getTimeFromHour } from '@/utils/time';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import { PRODUCTS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

defineOptions({
  name: 'DeficitIzdTable'
});

const props = withDefaults(defineProps<IDeficitIzdTableProps>(), {
  dataTestid: 'DeficitIzdTable',
  isErrorFetch: false,
  selectedColumns: () => new Set()
});
const emit = defineEmits<IDeficitIzdTableEmit>();

/**
 * Запрашивает повторную загрузку дефицита изделий у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const { $tt } = useTransate();

const { state: statePopover, closePopover, togglePopover } = usePopover();
const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();

const state = reactive<{
  seartchString: string;
  products: IProductDeficitWithProps[];
  selectedItems: IProductDeficitWithProps[];
  isAllSelected: boolean;
  sortedThColumns: Record<
    Extract<
      ProductionPlanSortField,
      ProductionPlanSortField.warehouseReadinessDate
    >,
    ITableSortThItem<
      Extract<
        ProductionPlanSortField,
        ProductionPlanSortField.warehouseReadinessDate
      >
    >
  >;
}>({
  seartchString: props.searchValue || '',
  products: [],
  selectedItems: [],
  isAllSelected: false,
  sortedThColumns: {
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.warehouseReadinessDate
    }
  }
});

const isTotalSelectDiable = computed(() => state.products.length === 0);

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => props.products,
  () => {
    const selectedIds = state.products
      .filter(product => product.isSelect)
      .map(product => product.id);

    const myQuantities = [];
    state.products.forEach(product => {
      myQuantities[product.id] = product.myQuantity;
    });

    setProducts();

    state.products = state.products.map(product => ({
      ...product,
      myQuantity: myQuantities[product.id] || product.myQuantity,
      isSelect: selectedIds.includes(product.id)
    }));

    setSelectedItems();
    setAllSelect();

    emit('unmount-select', state.selectedItems);
  },
  {
    deep: true
  }
);

const handleChangeSortTh = (): void => {
  emit('unmount-sort', Object.values(state.sortedThColumns));
};

const handleSearch = (value: string): void => {
  emit('unmount-search', value || state.seartchString);
};

const handleChangeAllSelect = (isSelect: boolean): void => {
  state.products.forEach(product => {
    product.isSelect = isSelect;
  });

  setSelectedItems();

  emit('unmount-select', state.selectedItems);
};

const handleChangeSelectProduct = (
  isSelected: boolean,
  product: IProductDeficitWithProps
): void => {
  product.isSelect = isSelected;

  setSelectedItems();

  emit('unmount-select', state.selectedItems);
};

const handleClickOnDemand = (product: IProductDeficitWithProps): void =>
  emitOpenOrder(product);

const handleClickOnName = (id: number): void => {
  emit('unmount-open-product', id);
};

const handleInputCount = (
  product: IProductDeficitWithProps,
  value: string | number
): void => {
  product.myQuantity = Number(value);

  if (product.isSelect) emit('unmount-select', state.selectedItems);
};

const emitOpenOrder = (product: ModelProductDeficit): void =>
  emit('unmount-open-order', product.id);

const setSelectedItems = (): void => {
  state.selectedItems = state.products.filter(product => product.isSelect);
};

const setAllSelect = (): void => {
  if (state.products.length === 0) {
    state.isAllSelected = false;
    return;
  }
  state.isAllSelected = state.products.every(product => product.isSelect);
};

const getPopoverOption = (product: ModelProductDeficit) => {
  const options = [
    {
      value: $tt('deficit.izd.table.actions.order'),
      permission: ORDERS_LIST_VIEW_POLICY,
      function: () => emitOpenOrder(product)
    },

    {
      value: $tt('deficit.izd.table.actions.note'),
      function: () => {
        emit('unmount-open-description', product.description);
      }
    }
  ];

  return options;
};

const setProducts = (): void => {
  state.products = props.products.map<IProductDeficitWithProps>(product => {
    const isDeficit = product.deficit < 0;
    const isActualDeficit =
      product.production_ordered + product.quantity - product.shipments_kolvo <
      0;
    const popoverOptions = getPopoverOption(product);
    const datePlane = product?.shipment?.date_shipments
      ? getLocalDate(product.shipment.date_shipments)
      : '-';

    let statusColor: TProductDeficitStatus = 'red';
    let status = statusWorkingsDeficit.notOrder;
    const recommendedBalance = product.min_remaining * 3;

    if (
      product.production_ordered > 0 &&
      product.quantity + product.production_ordered - product.shipments_kolvo >=
        product.min_remaining
    ) {
      status = statusWorkingsDeficit.order;
      statusColor = 'green';
    } else {
      status = statusWorkingsDeficit.notOrder;
      statusColor = 'red';
    }
    return {
      isSelect: false,
      isDeficit,
      isActualDeficit,
      statusColor,
      status,
      popoverOptions,
      datePlane,
      recommendedBalance,
      datePlaneReadyStorage: getLocalDate(product.warehouseReadinessDate, '-'),
      ...product
    };
  });
};

const resetSelected = (): void => {
  state.isAllSelected = false;
};

defineExpose({
  resetSelected
});

onMounted(() => {
  setProducts();
});
</script>

<style scoped>
.deficit-izd-table {
  color: var(--text-primary);
}

th.deficit-izd-table__th_selected {
  background-color: var(--table-surface-accent);
}

.deficit-izd-table__th_checkbox {
  width: 26px;
}

.deficit-izd-table__th_popover {
  width: 26px;
}

.deficit-izd-table__th_number {
  width: 40px;
}

.deficit-izd-table__th_designation {
  width: 140px;
}

.deficit-izd-table__th_article {
  width: 100px;
}

.deficit-izd-table__th_name {
  width: 180px;
}

.deficit-izd-table__th_date-plane {
  width: 80px;
}

.deficit-izd-table__th_deficit {
  width: 80px;
}

.deficit-izd-table__th_order-demand {
  width: 80px;
}

.deficit-izd-table__th_status {
  width: 100px;
}

.deficit-izd-table__th_balance,
.deficit-izd-table__th_min-balance,
.deficit-izd-table__th_recommended-balance {
  width: 70px;
}

.deficit-izd-table__th_standart-time-per-unit {
  width: 80px;
}

.deficit-izd-table__th_count {
  width: 80px;
}

.deficit-izd-table__th_order-from-production,
.deficit-izd-table__th_real-balance {
  width: 80px;
}

.deficit-izd-table__th_date-plane-ready {
  width: 100px;
}

th.deficit-izd-table__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

div.deficit-izd-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.deficit-izd-table__wrapper {
  display: flex;
  justify-content: center;
}

div.deficit-izd-table__search {
  max-width: 590px;
  height: 40px !important;
}

.deficit-izd-table__td {
  hyphens: auto;
  position: relative;
}

.deficit-izd-table__td:nth-child(5) {
  overflow-wrap: break-word;
}

.deficit-izd-table__td_center {
  text-align: center;
}

.deficit-izd-table__td_deficit {
  color: var(--status-errorDark);
}

.deficit-izd-table__td_warehouse-readiness-date_attention {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

.deficit-izd-table__link {
  color: var(--text-link);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;

  cursor: pointer;
}

.deficit-izd-table__link_center {
  text-align: center;
}
.deficit-izd-table__td_link {
  cursor: pointer;
}

fieldset.deficit-izd-table__input.input-yui-kit {
  width: 100%;
}

:deep(.popover-yui-kit__options__item) {
  min-width: 110px;
}

.deficit-izd-table__popover {
  height: 100%;
}

.deficit-izd-table__skeleton {
  min-height: 1lh;
}

.deficit-izd-table__td:nth-child(16) .deficit-izd-table__skeleton {
  min-height: 30px;
}
</style>
