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
            :options="state.statusWorkings"
            :selected-values="[state.selectEnumStatus]"
            @change="value => selectFilter('selectEnumStatus', value)"
          />
          <YFilterTag
            data-testid="DeficitCbed-Filters-Deficits"
            title="Дефициты: "
            :options="state.deficits"
            :selected-values="[state.selectEnumDeficit]"
            @change="value => selectFilter('selectEnumDeficit', value)"
          />
        </div>
        <div class="deficit-cbed__section__wrapper">
          <section class="deficit-cbed__section">
            <div
              data-testid="DeficitCbed-ScrollTable"
              class="table-yui-kit__border deficit-cbed__scroll-table"
              @scroll="callPagination"
            >
              <table
                id="defcb_table"
                data-testid="DeficitCbed-Table"
                class="table-yui-kit"
              >
                <thead
                  data-testid="DeficitCbed-TableHeader"
                  class="table-yui-kit__thead"
                >
                  <tr class="table-yui-kit__tr">
                    <th
                      data-testid="DeficitCbed-TableHeader-SelectAll"
                      class="table-yui-kit__th colored deficit-cbed__th-checkbox"
                    >
                      <YCheckbox
                        size="small"
                        @change="checkAll"
                        :modelValue="getCheckAll(Object.values(state.checked))"
                        data-testid="DeficitCbed-TableHeader-CheckboxSelectAll"
                      />
                    </th>
                    <th
                      class="table-yui-kit__th colored deficit-cbed__th-popover"
                      data-testid="DeficitCbed-TableHeader-More"
                    ></th>
                    <th
                      class="table-yui-kit__th colored deficit-cbed__th-number"
                      data-testid="DeficitCbed-TableHeader-Number"
                    >
                      №
                    </th>

                    <template
                      v-for="item of state.deficitItems.header"
                      :key="item.label"
                    >
                      <th
                        :class="`table-yui-kit__th colored ${transformToClasses(item.label)}`"
                        :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
                      >
                        {{ $tt(item.label) }}
                      </th>
                    </template>
                  </tr>
                  <tr
                    data-testid="DeficitCbed-TableHeader-SearchRow"
                    class="table-yui-kit__tr"
                  >
                    <th
                      :colspan="state.deficitItems.header.length + 3"
                      data-testid="DeficitCbed-TableHeader-SearchInput"
                      class="table-yui-kit__th table-yui-kit__td-search"
                    >
                      <YSearch
                        class="table-yui-kit__td-search__input"
                        placeholder="Поиск СБ по артиклу и наименованию"
                        show-history
                        v-model="state.searchString"
                        data-testid="DeficitCbed-SearchInput"
                      />
                    </th>
                  </tr>
                </thead>
                <tbody class="deficit-cbed__tbody table-yui-kit__tbody">
                  <tr
                    v-for="(cbed, inx) of state.allCbed"
                    :key="cbed.id"
                    class="table-yui-kit__tr"
                    @click="getCheck(!state.checked[cbed.id], cbed)"
                    :data-testid="`DeficitCbed-TableRow${cbed.id}`"
                  >
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-Select"
                    >
                      <YCheckbox
                        size="small"
                        :modelValue="state.checked[cbed.id]"
                        @update:modelValue="val => getCheck(val, cbed)"
                        @click.stop
                      />
                    </td>
                    <td
                      class="table-yui-kit__td td-popover"
                      data-testid="DeficitCbed-TableBody-More"
                      @click="openPopover(cbed.id)"
                      @click.stop
                    >
                      <YPopover
                        tooltip="Заказы, Примечание"
                        :is-show="state.openPopover[cbed.id]"
                        @close="closePopover(cbed.id)"
                        :options="getOptionsPopover(cbed)"
                      />
                    </td>
                    <td
                      class="table-yui-kit__td center"
                      data-testid="DeficitCbed-TableBody-Number"
                    >
                      {{ inx + 1 }}
                    </td>

                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-Designation"
                    >
                      {{ cbed.designation }}
                    </td>
                    <td
                      class="table-yui-kit__td deficit-cbed__td-clickable"
                      data-testid="DeficitCbed-TableBody-Name"
                      @dblclick="showInformIzdel(cbed.id)"
                      @click.stop
                    >
                      {{ cbed.name }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-UrgencyDate"
                    >
                      {{ returnFirstDate(cbed?.shipment, 'date_by_urgency') }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-PlanDate"
                    >
                      {{ returnFirstDate(cbed?.shipment, 'date_shipments') }}
                    </td>
                    <td
                      class="table-yui-kit__td deficit-cbed__td-deficit"
                      data-testid="DeficitCbed-TableBody-Deficit"
                    >
                      {{ cbed.deficit }}
                    </td>
                    <td
                      class="table-yui-kit__td deficit-cbed__td-clickable deficit-cbed__td-clickable_blue"
                      @click.stop="openNeedsShipmentsToSclad(cbed)"
                      data-testid="DeficitCbed-TableBody-NeedSclad"
                    >
                      {{ cbed.deficit_by_sclad }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-Stock"
                    >
                      {{ cbed.quantity }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-OrderedStatus"
                    >
                      <YBadges
                        v-if="formulaOfOrdered(cbed)"
                        disabled
                        text="Заказано"
                        type="green"
                      />
                      <YBadges v-else text="Не заказано" type="red" disabled />
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-MinStock"
                    >
                      {{ cbed.min_remaining }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-RecStock"
                    >
                      {{ cbed?.min_remaining * 3 }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-NormTime"
                    >
                      {{ cbed.parametrs[0].znach || 0 }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-OwnQty"
                    >
                      <YInputNumber
                        :min="0"
                        @click.stop
                        :model-value="cbed?.my_kolvo || cbed.min_remaining * 3"
                        @update:modelValue="changeQwQ"
                        size="small"
                        class="table-input active"
                      />
                    </td>
                    <td
                      class="table-yui-kit__td"
                      data-testid="DeficitCbed-TableBody-Ordered"
                    >
                      {{ cbed.production_ordered }}
                    </td>
                    <td
                      :class="[
                        `table-yui-kit__td`,
                        {
                          'deficit-cbed__td-deficit': calcRealStock(cbed) < 0
                        }
                      ]"
                      data-testid="DeficitCbed-TableBody-RealStock"
                    >
                      {{ calcRealStock(cbed) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
          <YButton
            class="deficit-cbed__start-button"
            size="small"
            @click="start"
            :disabled="!Object.values(state.checked).includes(true)"
            data-testid="DeficitCbed-StartButton"
          >
            Запустить в производство
          </YButton>
        </div>
      </div>
      <ModalStartProduction
        v-if="state.parametrs"
        :key="state.startProductionModalKey"
        :parametrs="state.parametrs"
        :acess="state.hasAcess"
        @unmount="unmountStartProduction"
        :data-testid="`DeficitCbed-StartProductionModal${state.startProductionModalKey}`"
      />
      <ModalDescription
        v-if="state.showDescriptionModal"
        :open-modal="state.showDescriptionModal"
        :parametrs="state.description"
        :data-testid="`DeficitCbed-DescriptionModal`"
        @close="state.showDescriptionModal = false"
      />
      <ModalCbed
        v-if="state.showCbedModal"
        :id="state.parametrsCbed"
        @unmount="state.showCbedModal = false"
        :data-testid="`DeficitCbed-CbedModal${state.parametrsCbed}`"
      />
      <ModalShipmentsToIzed
        :id="state.idForSchipment"
        :type="state.typeForShipment"
        v-if="state.shipmentKey"
        :key="state.shipmentKey"
        :acess="state.hasAcess"
        :data-testid="`DeficitCbed-ShipmentsToIzedModal${state.idForSchipment}`"
      />
      <ModalNeedShipmentsToSclad
        :id="state.selectIzd?.id"
        :key="state.modalNeedShipKey"
        :type="ActionEntityTypes.cbed"
        v-if="state.modalNeedShipKey && state.selectIzd"
        :data-testid="`DeficitCbed-NeedShipmentsToScladModal${state.selectIzd?.id}`"
      />
      <Loader v-if="state.loader" data-testid="DeficitCbed-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { handleScroll } from '@/utils/pagination';

import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import { reactive, watch, computed, onBeforeMount, onBeforeUnmount } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useShipmentStore } from '@/stores/shipments';
import {
  ActionEntityTypes,
  dateToFormat,
  EntityTypes,
  enumDeficit,
  IzdType,
  ModelCbed,
  ModelShipments,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { deficitTableItems } from './deficit-table-items';
import { toPascalCase } from '@/utils';

const cbedStore = useCbedStore();
const authStore = useAuthStore();

const shipmentsStore = useShipmentStore();

const state = reactive({
  searchString: '',
  cbedIds: [],
  shipmentIds: [],

  parametrs: null,
  startProductionModalKey: random(1, 888),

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
  openPopover: {},
  checked: {},
  modalNeedShipKey: null,
  isShowShipments: false,
  showCbedModal: false,
  allCbed: computed(() => cbedStore.getDeficitPaginate),
  allCbedCount: computed(() => cbedStore.getDeficitsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
  )
});

watch(
  () => state.searchString,
  async (str: string): Promise<void> => {
    clearPaginationData();
    state.searchString = str;
    state.toProductionArr = [];
    await fetchDeficit();
  }
);

const getCheckAll = (arr: boolean[]): boolean =>
  arr.length > 0 && arr.every(val => val);

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  Object.keys(state.checked).map(key => (state.checked[key] = val));
};

const getOptionsPopover = computed(() => {
  return (cbed: ModelCbed) => [
    {
      value: 'Примечание',
      function: () => openDescription(cbed.description)
    },
    {
      value: 'Заказы',
      function: () => returnShipmentsDateModal(cbed)
    }
  ];
});

const getCheck = (val: boolean, entity: ModelCbed): void => {
  state.selectIzd = entity;
  state.checked[entity.id] = val;

  const itemParent = !state.toProductionArr.some(item => item.id === entity.id);

  if (state.checked[entity.id] && itemParent) {
    state.toProductionArr = [...state.toProductionArr, entity];
    return;
  }
  if (!state.checked[entity.id]) {
    state.toProductionArr = state.toProductionArr.filter(
      iz => iz.id != entity.id
    );
    return;
  }
};

const getShipments = async shipmentsId => {
  const res = await shipmentsStore.fetchAllIzdToShipments(shipmentsId);

  res.cbedIds = res.cbeds.map(cbed => cbed?.id).filter(Boolean);
  return res;
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filteringType = filter;
};

const orderFiltering = async (ids: number[]): Promise<void> => {
  state.shipmentIds = ids;
  state.loader = true;
  state.cbedIds = [];
  for (const id of state.shipmentIds) {
    const res = await getShipments(id);
    state.cbedIds = [...state.cbedIds, ...res.cbedIds];
  }
  clearPaginationData();
  await fetchDeficit();
  state.loader = false;
};

const transformToClasses = (str: string): string => {
  const parts = str.split('.');
  if (parts.length < 3) return str;
  parts[0] = 'deficit';
  parts[1] = 'cbed';
  return `${parts[0]}-${parts[1]}__th-${parts[2]}`;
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

const calcRealStock = (cbed: ModelCbed): number =>
  cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad;

const unmountStartProduction = data => {
  if (!data) return;
  state.toProductionArr.forEach(el => {
    el.production_ordered += Number(el?.my_kolvo) || 0;
  });
};

const returnFirstDate = (shipment: ModelShipments, key: string): string =>
  shipment?.[key] ? dateToFormat(shipment?.[key]) : '-';

const filterCbeds = (): void => {
  state.checked = Object.fromEntries(
    Object.entries(state.checked).map(([key]) => [key, false])
  );
};

const changeQwQ = (value: string): void => {
  if (!state.selectIzd)
    return showMessage(
      '',
      'Для начала выберите Изделие, иначе данные не сохранятся!',
      'w'
    );
  state.selectIzd.my_kolvo = value;
};

const start = (): void => {
  const entityIds = Object.entries(state.checked).map(
    ([key, val]) => val && Number(key)
  );
  const toProductionArrIds = state.toProductionArr.map(item => item.id);

  state.loader = true;
  const paginateItems = state.allCbed.filter(
    itemRef =>
      entityIds.includes(itemRef.id) || toProductionArrIds.includes(itemRef.id)
  );
  state.loader = false;

  state.toProductionArr = paginateItems;

  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите СБ и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.cbed
  };
  filterCbeds();
  state.startProductionModalKey = random(1, 999);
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
  clearPaginationData();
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

const clearPaginationData = () => {
  state.searchString = '';
  cbedStore.clearAllDeficits();
};

const paginationFetch = async (): Promise<any> => {
  state.currentPage++;
  state.loader = true;
  const res = await fetchDeficit();
  if (res.rows?.length) {
    res.rows?.map(cbed => (state.checked[cbed.id] = false));
  }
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
    scrollElement: '.deficit-cbed__scroll-table'
  });
};

onBeforeMount(async () => {
  state.loader = true;
  cbedStore.clearAllCbed();
  state.currentPage = 0;
  const res = await updateData();
  if (res.rows?.length) {
    res.rows?.map(cbed => (state.checked[cbed.id] = false));
  }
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
      type: 'green'
    },
    {
      label: 'Заказы покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ];
});

onBeforeUnmount(() => {
  cbedStore.clearAllCbed();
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
  --base-page-font-size: 16px;
  & .deficit-cbed__start-button {
    justify-self: end;
  }
}

.deficit-cbed__with-filters {
  display: grid;
  grid-template-columns: 450px auto;
  grid-template-rows: 45px min-content;
  align-items: start;
  align-content: start;
  gap: 10px;
  margin-top: -10px;
  grid-template-areas:
    'filter filters'
    'table table';
}

.deficit-cbed__filters {
  display: grid;
  grid-column: filters;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

.deficit-cbed__section__wrapper {
  display: grid;
  gap: 10px;
  grid-area: table;
}

.deficit-cbed__section {
  padding: 15px;
  background: var(--white);
  border-radius: 10px;
  min-width: calc(100vw - 265px - 450px);
  overflow-x: hidden;
}

.deficit-cbed__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'filter filters'
    'filter table';
}

div.table-yui-kit__border {
  --table-background: var(--white);
  max-height: calc(100vh - 305px);
  display: grid;
  overflow: scroll;
  align-content: start;
}

table.table-yui-kit {
  border: none;
  margin-top: 0;
  font-size: 14px;
  table-layout: fixed;
  background: var(--table-background);
}

table.table-yui-kit th.table-yui-kit__th {
  padding: 6px;
  word-wrap: break-word;
  overflow: visible;
}

table.table-yui-kit thead.table-yui-kit__thead {
  z-index: 1;
}

table.table-yui-kit
  > tbody.deficit-cbed__tbody
  > tr.table-yui-kit__tr:nth-child(2n) {
  --background: var(--blue15);

  &:hover {
    --background: var(--blue11);
  }
}

table.table-yui-kit td.td-popover {
  overflow: visible;
  padding-inline: 4px;

  & :deep(.popover-yui-kit__wrapper) {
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

table.table-yui-kit {
  width: 100%;

  & th.deficit-cbed__th-checkbox {
    width: 50px;
  }

  & th.deficit-cbed__th-popover {
    width: 28px;
  }

  & th.deficit-cbed__th-number {
    width: 68px;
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

  & th.deficit-cbed__th-potentialStock,
  th.deficit-cbed__th-stock,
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

table.table-yui-kit td.deficit-cbed__td-deficit {
  color: var(--red6);
}

table.table-yui-kit td.deficit-cbed__td-clickable {
  /* Remove after lib publish */
  --text-link: #2563ed;

  user-select: none;
  color: var(--color, var(--text-link));
  text-decoration: underline;
}

.deficit-cbed__td-clickable_blue {
  --color: var(--text-blue);
}

table.table-yui-kit tr.table-yui-kit__tr:has(th.table-yui-kit__td-search) {
  --background: var(--white);
}

table.table-yui-kit th.table-yui-kit__td-search {
  div.search-yui-kit.table-yui-kit__td-search__input {
    width: 590px !important;
  }
}

.deficit-cbed__order-filter {
  overflow: hidden;
  padding-block: 9px;
  grid-area: filter;
  --order-filter-table-height: calc(100vh - 330px);
}
</style>
