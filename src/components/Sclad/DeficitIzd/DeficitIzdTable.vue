<template>
  <YTableNew class="deficit-izd-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew class="deficit-izd-table__head-row">
        <YTableTh class="deficit-izd-table__th">
          <div class="deficit-izd-table__wrapper">
            <YCheckbox
              size="small"
              v-model="state.isAllSelect"
              class="deficit-izd-table__checkbox"
              @change="handleChangeAllSelect"
            />
          </div>
        </YTableTh>

        <YTableTh class="deficit-izd-table__th" />

        <YTableTh class="deficit-izd-table__th">№</YTableTh>

        <YTableTh class="deficit-izd-table__th">{{
          $t('deficit.izd.table.headers.designation')
        }}</YTableTh>

        <YTableTh class="deficit-izd-table__th">{{
          $t('deficit.izd.table.headers.article')
        }}</YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.name') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.dateUrgency') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.datePlane') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.deficit') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.orderDemand')"
          >
            {{ $t('deficit.izd.table.headers.orderDemand') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.balance') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.status') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.minBalance')"
          >
            {{ $t('deficit.izd.table.headers.minBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.recommendedBalance')"
          >
            {{ $t('deficit.izd.table.headers.recommendedBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.standartTimePerUnit') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.count')"
          >
            {{ $t('deficit.izd.table.headers.count') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          {{ $t('deficit.izd.table.headers.orderFromProduction') }}
        </YTableTh>

        <YTableTh class="deficit-izd-table__th">
          <YTooltip
            class="deficit-izd-table__tooltip"
            position="top-right"
            :hint="$t('deficit.izd.table.tooltip.realBalance')"
          >
            {{ $t('deficit.izd.table.headers.realBalance') }}
          </YTooltip>
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        :placeholder="$t('deficit.izd.table.search.placeholder')"
        class="deficit-izd-table__search"
        v-model="state.seartchString"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="(product, idx) in state.products"
        :key="product.id"
        class="deficit-izd-table__row"
        @click="handleChangeSelectProduct(!product.isSelect, product)"
      >
        <YTableTd class="deficit-izd-table__td">
          <div class="deficit-izd-table__wrapper">
            <YCheckbox
              size="small"
              v-model="product.isSelect"
              class="deficit-izd-table__chekbox"
              @change="isSelect => handleChangeSelectProduct(isSelect, product)"
              @click.stop
            />
          </div>
        </YTableTd>

        <YTableTd class="deficit-izd-table__td" @click.stop>
          <YPopover
            class="deficit-izd-table__popover"
            :tooltip="$t('deficit.izd.table.tooltip.orderNote')"
            :options="product.popoverOptions"
          />
        </YTableTd>

        <YTableTd class="deficit-izd-table__td deficit-izd-table__td_center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="deficit-izd-table__td">
          {{ product.designation }}
        </YTableTd>

        <!-- Артикул -->
        <YTableTd class="deficit-izd-table__td">
          {{ product.articl }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd class="deficit-izd-table__td">
          <span
            class="deficit-izd-table__link"
            @click.stop="handleClickOnName(product.id)"
          >
            {{ product.name }}
          </span>
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="deficit-izd-table__td">
          {{ dateToFormat(product.shipment.date_by_urgency) }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="deficit-izd-table__td">
          {{ dateToFormat(product.shipment.date_shipments) }}
        </YTableTd>

        <!-- Дефицит -->
        <YTableTd
          class="deficit-izd-table__td deficit-izd-table__td_center"
          :class="{ 'deficit-izd-table__td_deficit': product.isDeficit }"
        >
          {{ product.deficit }}
        </YTableTd>

        <!-- Потребность по заказам покупателя -->
        <YTableTd class="deficit-izd-table__td deficit-izd-table__td_center">
          <span
            class="deficit-izd-table__link"
            @click.stop="handleClickOnDemand(product)"
          >
            {{ product.shipments_kolvo }}
          </span>
        </YTableTd>

        <!-- Остаток -->
        <YTableTd class="deficit-izd-table__td deficit-izd-table__td_center">
          {{ product.quantity }}
        </YTableTd>

        <!-- Статус -->
        <YTableTd class="deficit-izd-table__td">
          <YBadges
            v-if="product.shipment.status"
            class="deficit-izd-table__badges"
            :type="product.status"
            :text="product.shipment.status"
          />
        </YTableTd>

        <!-- Мин. остаток -->
        <YTableTd class="deficit-izd-table__td deficit-izd-table__td_center">
          {{ product.min_remaining }}
        </YTableTd>

        <!-- Рек. остаток -->
        <YTableTd class="deficit-izd-table__td deficit-izd-table__td_center">
          {{ product.min_remaining * 3 }}
        </YTableTd>

        <!-- Норма времени на одну единицу -->
        <YTableTd class="deficit-izd-table__td deficit-izd-table__td_center">
          {{ product.parametrs?.[0]?.znach }}
        </YTableTd>

        <!-- СВОЕ -->
        <YTableTd class="deficit-izd-table__td">
          <div class="deficit-izd-table__wrapper">
            <YInputNumber size="small" class="deficit-izd-table__input minor" />
          </div>
        </YTableTd>

        <!-- Заказано на производстве -->
        <YTableTd class="deficit-izd-table__td deficit-izd-table__td_center">
          {{ product.production_ordered }}
        </YTableTd>

        <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
        <YTableTd
          class="deficit-izd-table__td deficit-izd-table__td_center"
          :class="{ 'deficit-izd-table__td_deficit': product.isActualDeficit }"
        >
          {{
            product.production_ordered +
            product.quantity -
            product.shipments_kolvo
          }}
        </YTableTd>
      </YTableRowNew>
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
import useTransate from '@/extensions/use-translate';
import {
  dateToFormat,
  ModelProductDeficit,
  statusShipment
} from '@sep-erp-server/zod-shared';
import { debounce } from 'lodash';
import { IPopoverOption } from 'sep-yui/dist/components/Popover/interface/interface';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'DeficitIzdTable'
});

const props = defineProps<IDeficitIzdTableProps>();
const emit = defineEmits<IDeficitIzdTableEmit>();

const { $tt } = useTransate();

const state = reactive<{
  seartchString: string;
  products: IProductDeficitWithProps[];
  selectedIds: number[];
  isAllSelect: boolean;
}>({
  seartchString: '',
  products: [],
  selectedIds: [],
  isAllSelect: false
});
const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => state.seartchString,
  () => {
    handleSearch();
  }
);

watch(
  () => props.products,
  () => {
    setProducts();
  },
  {
    deep: true
  }
);

const handleSearch = debounce(() => {
  emit('unmount-search', state.seartchString);
}, 300);

const handleChangeSelectProduct = (
  isSelected: boolean,
  product: IProductDeficitWithProps
): void => {
  product.isSelect = isSelected;

  setSelectedIds();

  emit('unmount-select', state.selectedIds);

  setAllSelect();
};

const handleChangeAllSelect = (isSelect: boolean): void => {
  state.products.forEach(product => {
    product.isSelect = isSelect;
  });

  setSelectedIds();

  emit('unmount-select', state.selectedIds);
};

const handleClickOnDemand = (product: IProductDeficitWithProps): void =>
  emitOpenOrder(product);

const handleClickOnName = (id: number): void => {
  emit('unmount-open-product', id);
};

const emitOpenOrder = (product: ModelProductDeficit): void =>
  emit('unmount-open-order', product.id);

const setSelectedIds = (): void => {
  state.selectedIds = state.products
    .filter(product => product.isSelect)
    .map(product => product.id);
};

const setAllSelect = (): void => {
  state.isAllSelect = state.products.every(product => product.isSelect);
};

const getPopoverOption = (product: ModelProductDeficit): IPopoverOption[] => {
  const options: IPopoverOption[] = [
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
  state.products = props.products.map(product => {
    const isDeficit = product.deficit < 0;
    const isActualDeficit =
      product.production_ordered + product.quantity - product.shipments_kolvo <
      0;
    const popoverOptions = getPopoverOption(product);

    let status: TProductDeficitStatus = 'pink';

    switch (product.shipment.status) {
      case statusShipment.ban:
        status = 'pink';
        break;

      case statusShipment.done:
        status = 'green';
        break;

      case statusShipment.overbue:
        status = 'red';
        break;

      default:
        status = 'pink';
        break;
    }
    return {
      isSelect: false,
      isDeficit,
      isActualDeficit,
      status,
      popoverOptions,
      ...product
    };
  });
};

onMounted(() => {
  setProducts();
});
</script>

<style scoped>
.deficit-izd-table {
  color: var(--black3);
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

.deficit-izd-table__search {
  transition: all 0.2s ease;
}

.deficit-izd-table__row:nth-child(2n) {
  background-color: var(--blue15);
}

.deficit-izd-table__row:hover {
  background-color: var(--blue11);
}

.deficit-izd-table__td {
  hyphens: auto;
}

.deficit-izd-table__td:nth-child(5) {
  overflow-wrap: break-word;
}

.deficit-izd-table__td_center {
  text-align: center;
}

.deficit-izd-table__td_deficit {
  color: var(--red6);
}

.deficit-izd-table__link {
  color: var(--blue1);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;

  cursor: pointer;
}

fieldset.deficit-izd-table__input.input-yui-kit {
  width: 100%;
  background-color: var(--blue9);
}

:deep(.popover-yui-kit__options__item) {
  min-width: 110px;
}
</style>
