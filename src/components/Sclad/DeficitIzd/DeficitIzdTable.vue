<template>
  <YTableNew
    class="deficit-izd-table"
    :data-testid
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRowNew
        class="deficit-izd-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="deficit-izd-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="deficit-izd-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-TotalCheckbox-Wrapper-Checkbox`"
              :disabled="isTotalSelectDiable"
              @change="handleChangeAllSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Actions`"
        />

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Designation`"
        >
          {{ $t('deficit.izd.table.headers.designation') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Article`"
        >
          {{ $t('deficit.izd.table.headers.article') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          {{ $t('deficit.izd.table.headers.name') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-DateUrgency`"
        >
          {{ $t('deficit.izd.table.headers.dateUrgency') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-datePlane`"
        >
          {{ $t('deficit.izd.table.headers.datePlane') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Deficit`"
        >
          {{ $t('deficit.izd.table.headers.deficit') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-OrderDemand`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-OrderDemand-Tooltip`"
            :hint="$t('deficit.izd.table.tooltip.orderDemand')"
          >
            {{ $t('deficit.izd.table.headers.orderDemand') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Balance`"
        >
          {{ $t('deficit.izd.table.headers.balance') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Status`"
        >
          {{ $t('deficit.izd.table.headers.status') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-MinBalance`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-MinBalance-Tooltip`"
            :hint="$t('deficit.izd.table.tooltip.minBalance')"
          >
            {{ $t('deficit.izd.table.headers.minBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-ReccomendendBalance`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-recommendendBalance-Tooltip`"
            :hint="$t('deficit.izd.table.tooltip.recommendedBalance')"
          >
            {{ $t('deficit.izd.table.headers.recommendedBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-StandartTimePerUnit`"
        >
          {{ $t('deficit.izd.table.headers.standartTimePerUnit') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-Count`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-Count-Tooltip`"
            :hint="$t('deficit.izd.table.tooltip.count')"
          >
            {{ $t('deficit.izd.table.headers.count') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-OrderFromProduction`"
        >
          {{ $t('deficit.izd.table.headers.orderFromProduction') }}
        </YTableTh>

        <YTableTh
          class="deficit-izd-table__th"
          :data-testid="`${dataTestid}-HeadRow-RealBalance`"
        >
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-RealBalance-Tooltip`"
            :hint="$t('deficit.izd.table.tooltip.realBalance')"
          >
            {{ $t('deficit.izd.table.headers.realBalance') }}
          </YTooltip>
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.seartchString"
        class="deficit-izd-table__search"
        show-history
        :data-testid="`${dataTestid}-Search`"
        :placeholder="$t('deficit.izd.table.search.placeholder')"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 5" :key="l" class="deficit-izd-table__row">
          <YTableTd v-for="i in 18" :key="i" class="deficit-izd-table__td">
            <YSkeleton class="deficit-izd-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRowNew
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
              <YPopover
                class="deficit-izd-table__popover"
                :data-testid="`${dataTestid}-Row-Actions-Popover`"
                :is-show="statePopover.popoverOpen[product.id]"
                :options="product.popoverOptions"
                :tooltip="$t('deficit.izd.table.tooltip.orderNote')"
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
            class="deficit-izd-table__td deficit-izd-table__td_link"
            :data-testid="`${dataTestid}-Row-Name`"
            @click="handleClickOnName(product.id)"
            @mousedown.stop
          >
            <TableNameCell
              :attention="product?.attention"
              :description="product?.description"
              :discontinued="product?.discontinued"
            >
              {{ product.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Дата по срочности -->
          <YTableTd
            class="deficit-izd-table__td center"
            :data-testid="`${dataTestid}-Row-DateUrgency`"
          >
            {{ product.dateByUrgency }}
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
            <YBadges
              v-if="product.shipment?.status"
              class="deficit-izd-table__badges"
              disabled
              :data-testid="`${dataTestid}-Row-Status-Badges`"
              :text="product.status"
              :type="product.statusColor"
            />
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
              class="deficit-izd-table__input minor"
              size="small"
              is-integer
              :data-testid="`${dataTestid}-Row-MyQuantity-Input`"
              @mousedown.stop
              @update:modelValue="value => handleInputCount(product, value)"
            />
          </YTableTd>

          <!-- Заказано на производстве -->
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
        </YTableRowNew>
      </template>

      <YTableRow v-if="isPaginating" class="deficit-izd-table__row">
        <YTableTd v-for="i in 18" :key="i" class="deficit-izd-table__td">
          <YSkeleton class="deficit-izd-table__skeleton" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  IDeficitIzdTableEmit,
  IDeficitIzdTableProps,
  IProductDeficitWithProps,
  TProductDeficitStatus
} from '@/components/Sclad/DeficitIzd/interface/interface';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import { ModelProductDeficit, statusWorkingsDeficit } from '@pksep/zod-shared';

import { computed, onMounted, reactive, watch } from 'vue';
import { getTimeFromHour } from '@/utils/time';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

defineOptions({
  name: 'DeficitIzdTable'
});

const props = withDefaults(defineProps<IDeficitIzdTableProps>(), {
  dataTestid: 'DeficitIzdTable'
});
const emit = defineEmits<IDeficitIzdTableEmit>();

const { $tt } = useTransate();

const { state: statePopover, closePopover, togglePopover } = usePopover();

const state = reactive<{
  seartchString: string;
  products: IProductDeficitWithProps[];
  selectedItems: IProductDeficitWithProps[];
  isAllSelected: boolean;
}>({
  seartchString: '',
  products: [],
  selectedItems: [],
  isAllSelected: false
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

const handleSearch = (value: string): void => {
  emit('unmount-search', value || state.seartchString);
};

const handleChangeSelectProduct = (
  isSelected: boolean,
  product: IProductDeficitWithProps
): void => {
  product.isSelect = isSelected;

  setSelectedItems();

  emit('unmount-select', state.selectedItems);

  setAllSelect();
};

const handleChangeAllSelect = (isSelect: boolean): void => {
  state.products.forEach(product => {
    product.isSelect = isSelect;
  });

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

    const dateByUrgency = product?.shipment?.date_by_urgency
      ? getLocalDate(product.shipment.date_by_urgency)
      : '-';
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
      dateByUrgency,
      datePlane,
      recommendedBalance,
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
  color: var(--text-color);
}
.deficit-izd-table__th:nth-child(1) {
  width: 50px;
}

.deficit-izd-table__th:nth-child(2) {
  width: 28px;
}

.deficit-izd-table__th:nth-child(3) {
  width: 68px;
}

.deficit-izd-table__th:nth-child(4) {
  width: 140px;
}

.deficit-izd-table__th:nth-child(5) {
  width: 101px;
}

.deficit-izd-table__th:nth-child(6) {
  width: 260px;
}

.deficit-izd-table__th:nth-child(7),
.deficit-izd-table__th:nth-child(8) {
  width: 100px;
}

.deficit-izd-table__th:nth-child(9) {
  width: 90px;
}

.deficit-izd-table__th:nth-child(10) {
  width: 88px;
}

.deficit-izd-table__th:nth-child(11) {
  width: 85px;
}

.deficit-izd-table__th:nth-child(12) {
  width: 104px;
}

.deficit-izd-table__th:nth-child(13),
.deficit-izd-table__th:nth-child(14) {
  width: 85px;
}

.deficit-izd-table__th:nth-child(15) {
  width: 145px;
}

.deficit-izd-table__th:nth-child(16) {
  width: 80px;
}

.deficit-izd-table__th:nth-child(17),
.deficit-izd-table__th:nth-child(18) {
  width: 125px;
}

th.deficit-izd-table__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 8px;
}

div.deficit-izd-table__tooltip {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  width: 100%;
  hyphens: auto;
}

.deficit-izd-table__wrapper {
  display: flex;
  justify-content: center;
}

div.deficit-izd-table__search {
  max-width: 590px;
  height: 40px !important;
}

.deficit-izd-table__row:hover {
  background-color: var(--primary-pressed-light-color);
}

.deficit-izd-table__td {
  hyphens: auto;
  --td-vertical-padding: 4.5px;
}

.deficit-izd-table__td:nth-child(5) {
  overflow-wrap: break-word;
}

.deficit-izd-table__td_center {
  text-align: center;
}

.deficit-izd-table__td_deficit {
  color: var(--error-dark-color);
}

.deficit-izd-table__link {
  color: var(--link-color);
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
  background-color: var(--primary-hover-light-color);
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
