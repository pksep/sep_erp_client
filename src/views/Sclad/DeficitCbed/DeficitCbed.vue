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
          <YTableNew
            ref="table"
            data-testid="DeficitCbed-Table"
            class="deficit-cbed__table"
            @unmount-scroll="callPagination"
          >
            <template #head>
              <YHeadTableRowNew>
                <YTableTh
                  data-testid="DeficitCbed-TableHeader-SelectAll"
                  class="deficit-cbed__th-checkbox"
                >
                  <YCheckbox
                    size="small"
                    @change="checkAll"
                    :modelValue="
                      state.checkDeficits.size === state.allCbed.length &&
                      state.checkDeficits.size !== 0
                    "
                    data-testid="DeficitCbed-TableHeader-CheckboxSelectAll"
                  />
                </YTableTh>
                <YTableTh
                  class="deficit-cbed__th-popover"
                  data-testid="DeficitCbed-TableHeader-More"
                />
                <YTableTh
                  class="deficit-cbed__th-number"
                  data-testid="DeficitCbed-TableHeader-Number"
                >
                  №
                </YTableTh>

                <template
                  v-for="item of state.deficitItems.header"
                  :key="item.label"
                >
                  <YTableTh
                    :class="`${transformToClasses(item.label, ['deficit', 'cbed'])}`"
                    :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
                  >
                    <YTooltip
                      :position="item.tooltip?.position"
                      v-if="item.tooltip?.label"
                      :hint="$tt(item.tooltip.label)"
                      data-testid="DeficitIzdTable-HeadRow-Count-Tooltip"
                    >
                      {{ $tt(item.label) }}
                    </YTooltip>
                    <template v-else>
                      {{ $tt(item.label) }}
                    </template>
                  </YTableTh>
                </template>
              </YHeadTableRowNew>
            </template>
            <template #search>
              <YSearch
                class="large-table__search"
                :placeholder="$tt(state.deficitItems.searchPlaceholder)"
                show-history
                v-model="state.searchString"
                @enter="searchStr"
                @choosed="searchStr"
                data-testid="DeficitCbed-SearchInput"
              />
            </template>
            <template #body>
              <YTableRowNew
                v-for="(cbed, inx) of state.allCbed"
                :key="cbed.id"
                class="deficit-cbed__body-tr"
                @mousedown="getCheck(cbed)"
                :data-testid="`DeficitCbed-TableRow${cbed.id}`"
              >
                <YTableTd
                  class="deficit-cbed__checkbox"
                  data-testid="DeficitCbed-TableBody-Select"
                >
                  <YCheckbox
                    size="small"
                    :model-value="state.checkDeficits.has(cbed.id)"
                    @update:modelValue="() => getCheck(cbed)"
                    @mousedown.stop
                  />
                </YTableTd>
                <YTableTd
                  class="td-popover"
                  data-testid="DeficitCbed-TableBody-More"
                  @click.stop="openPopover(cbed.id)"
                  @mousedown.stop
                >
                  <YPopover
                    tooltip="Заказы, Примечание"
                    :is-show="state.openPopover[cbed.id]"
                    @close="closePopover(cbed.id)"
                    :options="getOptionsPopover(cbed)"
                  />
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td center"
                  data-testid="DeficitCbed-TableBody-Number"
                >
                  {{ inx + 1 }}
                </YTableTd>

                <YTableTd
                  class="deficit-cbed__td"
                  data-testid="DeficitCbed-TableBody-Designation"
                >
                  {{ cbed.designation }}
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td deficit-cbed__td-clickable"
                  data-testid="DeficitCbed-TableBody-Name"
                  @click.stop="showInformIzdel(cbed.id)"
                  @mousedown.stop
                >
                  {{ cbed.name
                  }}<AlertTriangle
                    v-if="cbed?.attention"
                    :text="cbed?.description"
                  />
                  <DiscontinuedIcon v-if="cbed.discontinued" />
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td"
                  data-testid="DeficitCbed-TableBody-UrgencyDate"
                >
                  {{
                    returnFirstDate(cbed?.actual_shipment, 'date_by_urgency')
                  }}
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td"
                  data-testid="DeficitCbed-TableBody-PlanDate"
                >
                  {{ returnFirstDate(cbed?.actual_shipment, 'date_shipments') }}
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td deficit-cbed__td-deficit"
                  data-testid="DeficitCbed-TableBody-Deficit"
                >
                  {{ cbed.deficit }}
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td deficit-cbed__td-clickable deficit-cbed__td-clickable_blue"
                  @click.stop="openNeedsShipmentsToSclad(cbed)"
                  @mousedown.stop
                  data-testid="DeficitCbed-TableBody-NeedSclad"
                >
                  {{ cbed.deficit_by_sclad }}
                </YTableTd>
                <YTableTd
                  data-testid="DeficitCbed-TableBody-Stock"
                  class="deficit-cbed__td deficit-cbed__td-center"
                >
                  {{ cbed.quantity }}
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td deficit-cbed__td-center deficit-cbed__status"
                  data-testid="DeficitCbed-TableBody-OrderedStatus"
                >
                  <YBadges
                    v-if="formulaOfOrdered(cbed)"
                    disabled
                    text="Заказано"
                    type="green"
                  />
                  <YBadges v-else text="Не заказано" type="red" disabled />
                </YTableTd>
                <YTableTd
                  data-testid="DeficitCbed-TableBody-MinStock"
                  class="deficit-cbed__td deficit-cbed__td-center"
                >
                  {{ cbed.min_remaining }}
                </YTableTd>
                <YTableTd
                  data-testid="DeficitCbed-TableBody-RecStock"
                  class="deficit-cbed__td deficit-cbed__td-center"
                >
                  {{ cbed?.min_remaining * 3 }}
                </YTableTd>
                <YTableTd
                  data-testid="DeficitCbed-TableBody-NormTime"
                  class="deficit-cbed__td deficit-cbed__td-center"
                >
                  {{ cbed.parametrs[0].znach || 0 }}
                </YTableTd>
                <YTableTd
                  class="deficit-cbed__td deficit-cbed__td-qwnty"
                  data-testid="DeficitCbed-TableBody-OwnQty"
                >
                  <YInputNumber
                    :min="0"
                    v-model="cbed.myQuantity"
                    is-integer
                    @mousedown.stop
                    @click.stop
                    @update:modelValue="
                      (value: string) => changeQwQ(cbed, value)
                    "
                    size="small"
                    class="table-input active"
                  />
                </YTableTd>
                <YTableTd
                  data-testid="DeficitCbed-TableBody-Ordered"
                  class="deficit-cbed__td deficit-cbed__td-center"
                >
                  {{ cbed.production_ordered }}
                </YTableTd>
                <YTableTd
                  :class="[
                    'deficit-cbed__td-center',
                    'deficit-cbed__td',
                    {
                      'deficit-cbed__td-deficit': calcRealStock(cbed) < 0
                    }
                  ]"
                  data-testid="DeficitCbed-TableBody-RealStock"
                >
                  {{ calcRealStock(cbed) }}
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>
        </section>

        <YButton
          class="deficit-cbed__start-button"
          size="small"
          @click="start"
          :disabled="!state.checkDeficits.size"
          data-testid="DeficitCbed-StartButton"
        >
          Запустить в производство
        </YButton>
      </div>

      <DeficitCbedTable :items="stateTable.items" />

      <ModalStartProduction
        :open="state.isShowStartModal"
        :parametrs="state.parametrs"
        :acess="state.hasAcess"
        :data-testid="`DeficitCbed-StartProductionModal`"
        @unmount-save="unmountStartProduction"
        @unmount-close="unmountCloseStartModal"
      />
      <ModalDescription
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        :data-testid="`DeficitCbed-DescriptionModal`"
        @close="state.showDescriptionModal = false"
      />
      <ModalCbed
        :open="state.showCbedModal"
        :id="state.parametrsCbed"
        :data-testid="`DeficitCbed-CbedModal${state.parametrsCbed}`"
        @unmount="state.showCbedModal = false"
      />
      <ModalShipmentsToIzed
        v-if="state.shipmentKey"
        :id="state.idForSchipment"
        :type="state.typeForShipment"
        :key="state.shipmentKey"
        :acess="state.hasAcess"
        :data-testid="`DeficitCbed-ShipmentsToIzedModal${state.idForSchipment}`"
      />
      <ModalNeedShipmentsToSclad
        :open="state.isShowBelongin"
        :id="state.selectIzd?.id"
        :acess="state.hasAcess"
        :type="IzdType.cbed"
        :data-testid="`DeficitCbed-NeedShipmentsToScladModal${state.selectIzd?.id}`"
        @unmount-close="unmountCloseModal"
      />

      <ModalNormTimeOperation
        v-if="state.showNormTimeOperation"
        :key="state.normTimeOperationKey"
        :izdelie="state.selectIzd"
        :type="ActionEntityTypes.cbed"
        :data-testid="`DeficitCbed-NormTimeOperationModal${state.normTimeOperationKey}`"
      />
      <Loader v-if="state.loader" data-testid="DeficitCbed-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { handleScroll } from '@/utils/pagination';
import { random } from 'lodash';
import {
  ActionEntityTypes,
  dateToFormat,
  EntityTypes,
  enumDeficit,
  IzdType,
  ModelCbed,
  ModelShipments,
  OrderTypeEnum,
  statusWorkingsDeficit,
  moreMinusNum
} from '@pksep/zod-shared';
import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  reactive,
  useTemplateRef
} from 'vue';
import { deficitTableItems } from './deficit-table-items';

import BasePage from '@/components/BasePage/BasePage.vue';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction';
import ModalNormTimeOperation from '@/components/Sclad/ModalNormTimeOperation';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useShipmentStore } from '@/stores/shipments';
import ModalDescription from '@/UI/ModalDescription';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import { toPascalCase } from '@/utils';
import { transformToClasses } from '@/utils/translate';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { useStockOrderStore } from '@/stores/stock-order';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DeficitCbedTable from '@/components/Sclad/DeficitCbed/DeficitCbedTable.vue';
import useDeficitCbedTable from '@/components/Sclad/DeficitCbed/extension/use-deficit-cbed-table';

const cbedStore = useCbedStore();
const authStore = useAuthStore();

const { fetchCbedDeficit, state: stateTable } = useDeficitCbedTable();

const shipmentsStore = useShipmentStore();
const stockStore = useStockOrderStore();

const state = reactive({
  searchString: '',
  cbedIds: [],
  shipmentIds: [],
  stockIds: [],

  parametrs: null,
  isShowStartModal: false,

  isShowBelongin: false,

  showDescriptionModal: false,
  description: '',

  toProductionArr: [],
  shipmentKey: null,
  assemblyWorkings: [],

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),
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
  modalNeedShipKey: null,
  isShowShipments: false,
  showCbedModal: false,
  allCbed: computed(() => cbedStore.getDeficitPaginate),
  allCbedCount: computed(() => cbedStore.getDeficitsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
  )
});

const tableRef = useTemplateRef('table');

const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

const unmountCloseModal = (): void => {
  state.isShowBelongin = false;
};

const searchStr = async (str: string): Promise<void> => {
  state.searchString = str;
  clearData();
  state.toProductionArr = [];
  await updateData();
};

const getOptionsPopover = computed(() => {
  return (cbed: ModelCbed) => [
    {
      value: 'Заказы',
      function: () => returnShipmentsDateModal(cbed)
    },
    {
      value: 'Примечание',
      function: () => openDescription(cbed.description)
    }
  ];
});

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) state.allCbed.forEach(user => state.checkDeficits.add(user.id));
  else state.checkDeficits.clear();
};

const getCheck = (entity: ModelCbed): void => {
  state.selectIzd = entity;
  if (state.checkDeficits.has(entity.id)) {
    state.checkDeficits.delete(entity.id);
  } else {
    state.checkDeficits.add(entity.id);
  }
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
  scrollToTop();
  state.currentPage = 0;
  checkAll(false);
  cbedStore.clearAllDeficits();
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

const scrollToTop = (): void => {
  if (tableRef.value) {
    (tableRef.value as unknown as { scrollToTop: () => void })?.scrollToTop();
  }
};

const calcRealStock = (cbed: ModelCbed): number =>
  cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad;

const unmountStartProduction = data => {
  filterCbeds();
  if (!data?.length) return;
  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });
};

const changeMyQuantity = (id: number, minusValue: number): void => {
  const item = state.allCbed.find(item => item.id === id);

  item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
  item.production_ordered = item.production_ordered + minusValue;

  cbedStore.setCbedById(item.id, item);
};

const returnFirstDate = (shipment: ModelShipments, key: string): string =>
  shipment?.[key] ? dateToFormat(shipment?.[key]) : '-';

const filterCbeds = (): void => {
  state.checkDeficits.clear();
};

const changeQwQ = (cbed, value: string): void => {
  cbed.myQuantity = Number(value);
  if (state.selectIzd?.id) {
    state.selectIzd.myQuantity = Number(value);
  }
};

const start = (): void => {
  state.loader = true;
  const paginateItems = state.allCbed.filter(itemRef =>
    state.checkDeficits.has(itemRef.id)
  );
  state.loader = false;

  state.toProductionArr = paginateItems;

  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите СБ и заказ', 'w');

  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.cbed
  };
  state.isShowStartModal = true;
};

const openDescription = (description: string): void => {
  state.showDescriptionModal = true;
  state.description = description;
};

const showInformIzdel = (id: number): void => {
  if (!id) return;
  state.showCbedModal = true;
  state.parametrsCbed = id;
};

const returnShipmentsDateModal = async izd => {
  if (!izd.id) return false;
  state.typeForShipment = EntityTypes.cbed;
  state.idForSchipment = izd.id;

  state.shipmentKey = random(1, 999);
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

const formulaOfOrdered = (cbed: ModelCbed): boolean => {
  return (
    cbed.production_ordered > 0 &&
    cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad >=
      cbed.min_remaining
  );
};

const openNeedsShipmentsToSclad = izd => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Сборка не выбрана', 'w');

  state.isShowBelongin = true;

  state.modalNeedShipKey = random(1, 999);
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

const paginationFetch = async (): Promise<any> => {
  state.currentPage++;
  state.loader = true;
  const res = await fetchDeficit();
  state.loader = false;
  return res;
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allCbedCount,
    itemsLength: state.allCbed.length,
    state: state,
    scrollElement: '.deficit-cbed__table'
  });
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
