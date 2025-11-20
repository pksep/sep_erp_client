<template>
  <BasePage class="deficit-cbed" data-testid="DeficitCbed">
    <template #title>
      {{ $tt('sclad.assemblies') }}
    </template>
    <template #default>
      <div
        class="deficit-cbed__with-filters"
        data-testid="DeficitCbed-Filters-Wrapper"
      >
        <OrderFilter
          class="deficit-cbed__order-filter"
          data-testid="DeficitCbed-Filters-OrderFilter"
          @unmount-select="orderFiltering"
          @unmount-type="typeOrderFiltering"
        />
        <div class="deficit-cbed__filters" data-testid="DeficitCbed-Filters">
          <YFilterTag
            data-testid="DeficitCbed-Filters-Status"
            title="Статус: "
            :multiply="false"
            :options="state.statusWorkings"
            :selected-values="[state.selectEnumStatus]"
            @change="value => selectFilter('selectEnumStatus', value)"
          />
          <YFilterTag
            data-testid="DeficitCbed-Filters-Deficits"
            title="Дефициты: "
            :options="state.deficits"
            :multiply="false"
            :selected-values="[state.selectEnumDeficit]"
            @change="value => selectFilter('selectEnumDeficit', value)"
          />
        </div>
        <section class="deficit-cbed__section">
          <DeficitCbedTable
            class="deficit-cbed__table"
            :items="stateTable.items"
            :search-value="stateTable.searchValue"
            @unmount-search="unmountSearch"
            @unmount-paginate="unmountPaginate"
            @unmount-scroll="callPagination"
            @unmount-select="unmountSelectCbeds"
            @unmount-change-stock-order-item="unmountChangeStockOrderItem"
            @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
            @unmount-delete-stock-order="unmountDeleteStockOrder"
          />
        </section>

        <YButton
          class="deficit-cbed__start-button"
          size="small"
          :disabled="isDisabledPutIntoProductin"
          data-testid="DeficitCbed-StartButton"
          @click="handlePutIntoProduction"
        >
          Запустить в производство
        </YButton>
      </div>

      <ModalStartProduction
        :open="stateNew.isShowStartModal"
        :parametrs="stateNew.parametrs"
        :acess="state.hasAcess"
        :data-testid="`DeficitCbed-StartProductionModal`"
        @unmount-save="unmountStartProduction"
        @unmount-close="unmountCloseModal"
      />
      <Loader v-if="state.loader" data-testid="DeficitCbed-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import {
  enumDeficit,
  IzdType,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { computed, onBeforeMount, onBeforeUnmount, reactive } from 'vue';
import { deficitTableItems } from './deficit-table-items';

import BasePage from '@/components/BasePage/BasePage.vue';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useShipmentStore } from '@/stores/shipments';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import { useStockOrderStore } from '@/stores/stock-order';
import DeficitCbedTable from '@/components/Sclad/DeficitCbed/DeficitCbedTable.vue';
import useDeficitCbedTable from '@/components/Sclad/DeficitCbed/extension/use-deficit-cbed-table';
import { IDeficitCbedTableItem } from '@/components/Sclad/DeficitCbed/interface/interface';

const cbedStore = useCbedStore();
const authStore = useAuthStore();

const shipmentsStore = useShipmentStore();
const stockStore = useStockOrderStore();

const props = defineProps<{
  q?: string;
  statusWorking?: statusWorkingsDeficit;
  statusDeficit?: enumDeficit;
}>();

const {
  fetchCbedDeficit,
  state: stateTable,
  unmountSearch,
  unmountPaginate,
  callPagination,
  changeMyQuantity,
  unmountChangeStockOrderItem,
  unmountDeleteStockOrder,
  unmountDeleteStockOrderItem
} = useDeficitCbedTable({
  filters: {
    searchValue: props.q,
    statusWorking: props.statusWorking,
    statusDeficit: props.statusDeficit
  }
});

const stateNew = reactive<{
  parametrs: {
    izd: any;
    type: IzdType;
  };
  selectedCbeds: IDeficitCbedTableItem[];
  isShowStartModal: boolean;
}>({
  parametrs: {
    izd: [],
    type: IzdType.cbed
  },
  selectedCbeds: [],
  isShowStartModal: false
});

const state = reactive({
  searchString: '',
  cbedIds: [],
  shipmentIds: [],
  stockIds: [],

  parametrs: null,

  toProductionArr: [],
  shipmentKey: null,
  assemblyWorkings: [],

  filteringType: OrderTypeEnum.buyer,

  parametrsCbed: null,

  selectIzd: null,

  loader: false,
  deficitItems: deficitTableItems,

  idForSchipment: null,
  typeForShipment: null,

  selectEnumStatus: statusWorkingsDeficit.all,
  selectEnumDeficit: enumDeficit.all,
  statusWorkings: [],
  deficits: [],
  currentPage: 0,
  checkDeficits: new Set(),
  openPopover: {},
  allCbed: computed(() => cbedStore.getDeficitPaginate),
  allCbedCount: computed(() => cbedStore.getDeficitsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
  )
});

const isDisabledPutIntoProductin = computed(
  () => stateNew.selectedCbeds.length === 0
);

const unmountCloseModal = (): void => {
  stateNew.isShowStartModal = false;
};

const unmountSelectCbeds = (cbeds: IDeficitCbedTableItem[]): void => {
  stateNew.selectedCbeds = cbeds;
};

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) state.allCbed.forEach(user => state.checkDeficits.add(user.id));
  else state.checkDeficits.clear();
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filteringType = filter;
};

const getShipments = async (shipmentsId: number) => {
  let entityIds = [];

  if (state.filteringType === OrderTypeEnum.buyer) {
    state.loader = true;
    const res = await shipmentsStore.fetchAllIzdToShipments(shipmentsId);
    state.loader = false;

    res.cbedIds = res.cbeds.map(cbed => cbed?.id).filter(Boolean);

    entityIds = res.cbedIds;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    entityIds = stockStore.getStockOrders
      .filter(
        stock =>
          state.stockIds.includes(stock.id) &&
          stock.items.some(item => item.cbed_id)
      )
      .flatMap(stock =>
        stock.items.map(item => item.cbed_id !== null && item.cbed_id)
      );

    entityIds = entityIds.flat();

    if (state.stockIds.length && !entityIds.length) {
      clearData();
      return [];
    }
  }
  return entityIds;
};

const orderFiltering = async (ids: number[]): Promise<void> => {
  state.cbedIds = [];
  state.loader = true;
  switch (state.filteringType) {
    case OrderTypeEnum.buyer:
      state.shipmentIds = ids;
      for (const id of state.shipmentIds) {
        const ids = await getShipments(id);
        state.cbedIds = [...state.cbedIds, ...ids];
      }
      break;

    case OrderTypeEnum.sclad:
      state.stockIds = ids;
      for (const id of state.stockIds) {
        const ids = await getShipments(id);
        state.cbedIds = [...state.cbedIds, ...ids];
      }
      break;
  }
  clearData();
  if (state.cbedIds.length > 0 || ids.length === 0) {
    await fetchDeficit();
  }
  state.loader = false;
};

const clearData = (): void => {
  state.currentPage = 0;
  checkAll(false);
  cbedStore.clearAllDeficits();
};

const unmountStartProduction = (data: IDeficitCbedTableItem[]) => {
  if (!data?.length) return;

  console.log(data);

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });
};

const handlePutIntoProduction = (): void => {
  if (!stateNew.selectedCbeds)
    return showMessage('', 'Для начала выберите сборку', 'w');

  stateNew.parametrs = {
    izd: stateNew.selectedCbeds,
    type: IzdType.cbed
  };

  stateNew.isShowStartModal = true;
};

const selectFilter = (
  select: string,
  value: statusWorkingsDeficit | enumDeficit
): void => {
  if (value.length > 0) {
    state[select] = value[0];
  } else {
    if (Object.values(enumDeficit).some(val => val === value)) {
      state[select] = enumDeficit.all;
    } else {
      state[select] = statusWorkingsDeficit.all;
    }
  }
  clearData();
  updateData().catch(error => {
    console.error(error);
  });
};

const fetchDeficit = async (
  status: {
    working: statusWorkingsDeficit;
    deficit: enumDeficit;
  } = {
    working: state.selectEnumStatus,
    deficit: state.selectEnumDeficit
  }
) => {
  fetchCbedDeficit();
  return await cbedStore.fetchPaginateDeficit({
    page: state.currentPage,
    statusWorking: status.working,
    statusDeficit: status.deficit,
    cbedIds: state.cbedIds,
    shipmentIds:
      state.filteringType === OrderTypeEnum.buyer ? state.shipmentIds : [],
    searchString: state.searchString
  });
};

const updateData = async () => {
  state.loader = true;
  const res = await fetchDeficit({
    working: state.selectEnumStatus,
    deficit: state.selectEnumDeficit
  });
  state.loader = false;
  return res;
};

onBeforeMount(async () => {
  state.loader = true;
  clearData();
  state.currentPage = 0;

  await updateData();
  state.loader = false;

  state.statusWorkings = [
    {
      label: 'Заказано',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Не заказано',
      value: statusWorkingsDeficit.notOrder,
      type: 'red'
    }
  ];

  state.deficits = [
    {
      label: 'Общие',
      value: enumDeficit.common,
      type: 'blue'
    },
    {
      label: 'Заказы склада',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ];
});

onBeforeUnmount(() => {
  clearData();
});
</script>
<style scoped>
.table_block {
  display: flex;
  gap: 4px;
}

.deficit-cbed {
  display: grid;
  gap: 10px;
  width: 100%;

  & .deficit-cbed__start-button {
    grid-area: footer;
    justify-self: end;
  }
}

.deficit-cbed__with-filters {
  --order-filter-size: 450px;
  display: grid;
  grid-template-columns: var(--order-filter-size) auto;
  gap: 10px;
  grid-template-areas:
    'filter filters'
    'table table'
    'footer footer';
}

.deficit-cbed__filters {
  display: grid;
  grid-column: filters;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

.deficit-cbed__section {
  padding: 15px;
  background: var(--white);
  border-radius: 10px;
  overflow-x: hidden;
  grid-area: table;
  max-width: calc(100vw - 265px);
}

td.deficit-cbed__td {
  --td-vertical-padding: 4.5px;
}

td.deficit-cbed__checkbox {
  --td-vertical-padding: 4.5px;
}

.deficit-cbed__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'filter filters'
    'filter table'
    'filter footer';
}

.deficit-cbed__table {
  --table-background: var(--white);
  color: var(--black3);
  width: 100%;
  height: calc(100vh - 305px);
  background: var(--table-background);
}

.deficit-cbed__table th {
  padding: 7.5px;
  word-wrap: break-word;
  line-height: inherit;
  overflow: visible;
}

.deficit-cbed__table
  tbody.table__body
  > tr.deficit-cbed__body-tr:nth-child(2n) {
  background: var(--blue15);

  &:hover {
    background: var(--blue11);
  }
}

.deficit-cbed__table td.td-popover {
  overflow: visible;
  padding-left: 5px;
  --td-vertical-padding: 4.5px;

  & :deep(.popover-yui-kit__wrapper) {
    height: 100%;
    color: var(--grey4);

    &:hover,
    &.active-yui-kit {
      color: var(--border-blue);
    }
  }
}

.table-input {
  width: 100%;
  font-size: 14px;
  max-height: 30px;
  --background: var(--blue15);

  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
    padding-block: 5px;
  }
}
.deficit-cbed__table {
  width: 100%;
  --th-horizontal-padding: 8px;

  & :deep(.tooltip-yui-kit) {
    width: initial;
  }
  & th {
    max-height: 66px;
  }

  & th.deficit-cbed__th-checkbox {
    width: 50px;
    vertical-align: middle;

    & .checkbox-yui-kit {
      margin-top: 5px;
      margin-left: 0.5px;
    }
  }

  & th.deficit-cbed__th-popover {
    width: 28px;
  }

  & th.deficit-cbed__th-number {
    width: 45px;
  }

  & th.deficit-cbed__th-designation {
    width: 140px;
  }

  & th.deficit-cbed__th-name {
    width: 260px;
  }

  & th.deficit-cbed__th-dueDate,
  th.deficit-cbed__th-plannedDeliveryDate {
    width: 100px;
  }

  & th.deficit-cbed__th-deficit {
    width: 90px;
  }
  & th.deficit-cbed__th-potentialStock {
    width: 88px;
    overflow: hidden;
    & :deep(.tooltip-yui-kit) {
      hyphens: auto;
    }
  }

  & th.deficit-cbed__th-stock,
  th.deficit-cbed__th-minStock,
  th.deficit-cbed__th-recommendedStock {
    width: 85px;
  }

  & th.deficit-cbed__th-status {
    width: 101px;
  }

  & th.deficit-cbed__th-timeNormPerUnit {
    width: 145px;
  }

  & th.deficit-cbed__th-qwq {
    width: 80px;
  }

  & th.deficit-cbed__th-orderedForProduction,
  th.deficit-cbed__th-actualStock {
    width: 125px;
  }
}

.deficit-cbed__table td.deficit-cbed__td-deficit {
  color: var(--red6);
  text-align: center;
}

.deficit-cbed__table td.deficit-cbed__status {
  padding: 0;
  padding-left: 8px;
}

.deficit-cbed__table td.deficit-cbed__checkbox {
  text-align: center;
  & .checkbox-yui-kit {
    margin-top: 4px;
    margin-left: 0.5px;
  }
}

.deficit-cbed__table td.deficit-cbed__td-clickable {
  /* Remove after lib publish */
  --text-link: #2563ed;

  user-select: none;
  color: var(--color, var(--text-link));
  text-decoration: underline;
}

td.deficit-cbed__td-clickable_blue {
  --color: var(--text-blue);
  text-align: center;
}

td.deficit-cbed__td-center {
  text-align: center;
}

.deficit-cbed__order-filter {
  overflow: hidden;
  padding-block: 9px;
  grid-area: filter;
  --order-filter-table-height: calc(100vh - 330px);
}
</style>
