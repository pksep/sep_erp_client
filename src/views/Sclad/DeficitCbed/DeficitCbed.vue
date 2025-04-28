<template>
  <BasePage class="deficit-cbed" data-testid="DeficitCbed">
    <template #title>
      {{ $tt('sclad.assemblies') }}
    </template>
    <template #default>
      <div class="deficit-cbed__filters" data-testid="DeficitCbed-Filters">
        <YFilterTag
          data-testid="DeficitCbed-Filters-Status"
          title="Статус: "
          :options="state.statusWorkings"
          :selected-values="[state.selectEnumStatus]"
          @change="value => selectFilter(state.selectEnumDeficit, value)"
        />
        <YFilterTag
          data-testid="DeficitCbed-Filters-Deficits"
          title="Дефициты: "
          :options="state.deficits"
          :selected-values="[state.selectEnumDeficit]"
          @change="value => selectFilter(state.selectEnumDeficit, value)"
        />
      </div>
      <!--
          <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="ComplectKit-ShipmentList-Shipments"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="ComplectKit-ShipmentList-ShipmentsShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
    </div>
    <div class="table_block" data-testid="ComplectKit-ShipmentList-TableBlock">
      <div
        style="width: auto"
        data-testid="ComplectKit-ShipmentList-TableBlock-Wrapper"
      >
        <ShipmentList
          v-if="state.isShowShipments"
          ref="shipmentListRef"
          :modelsInclude="[IzdType.cbed]"
          @unmount_set="toSetOrders"
          @update_data="clearAllCbed"
          @unmount_set_work="toSetOrdersAss"
          data-testid="DeficitCbed-ShipmentList-Table"
        />
      </div>
-->
      <section class="deficit-cbed__section">
        <div
          data-testid="DeficitCbed-ScrollTable"
          class="table-yui-kit__border"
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
                  class="table-yui-kit__th colored"
                  data-testid="DeficitCbed-TableHeader-Number"
                >
                  №
                </th>
                <th
                  data-testid="DeficitCbed-TableHeader-SelectAll"
                  class="table-yui-kit__th colored"
                >
                  <!--
                @click="selectAllItem
                -->
                  <YCheckbox size="small" />
                </th>
                <th
                  class="table-yui-kit__th colored"
                  data-testid="DeficitCbed-TableHeader-More"
                ></th>
                <template
                  v-for="item of state.deficitItems.header"
                  :key="item.label"
                >
                  <th
                    class="table-yui-kit__th colored"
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
                    placeholder="Поиск СБ по артиклу и наименованию"
                    show-history
                    v-model="state.searchString"
                    data-testid="DeficitCbed-SearchInput"
                  />
                </th>
              </tr>
            </thead>
            <tbody class="deficit-cbed__tbody">
              <tr
                v-for="(cbed, inx) of state.allCbed"
                :key="cbed.id"
                class="table-yui-kit__tr"
                @click="setIzdels(cbed)"
                :data-testid="`DeficitCbed-TableRow${cbed.id}`"
              >
                <td
                  class="table-yui-kit__td center"
                  data-testid="DeficitCbed-TableBody-Number"
                >
                  {{ inx + 1 }}
                </td>
                <td
                  class="table-yui-kit__td"
                  data-testid="DeficitCbed-TableBody-Select"
                >
                  <!--
                @click="e => toProduction(cbed, e.target)"
                -->
                  <YCheckbox size="small" />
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
                    @close="() => (state.openPopover[cbed.id] = false)"
                    :options="[
                      {
                        value: 'Примечание',
                        function: () => openDescription(cbed.description)
                      },
                      {
                        value: 'Заказы',
                        function: () => returnShipmentsDateModal(cbed)
                      }
                    ]"
                  />
                </td>
                <td
                  class="table-yui-kit__td"
                  npo-copy
                  npo-copy-content
                  data-testid="DeficitCbed-TableBody-Designation"
                >
                  {{ cbed.designation }}
                </td>
                <td
                  class="table-yui-kit__td"
                  data-testid="DeficitCbed-TableBody-Name"
                  @dblclick="showInformIzdel(cbed.id)"
                  npo-copy
                  npo-copy-content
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
                  class="table-yui-kit__td"
                  data-testid="DeficitCbed-TableBody-Deficit"
                >
                  {{ cbed.deficit }}
                </td>
                <td
                  class="table-yui-kit__td"
                  @click="openNeedsShipmentsToSclad(cbed)"
                  data-testid="DeficitCbed-TableBody-NeedSclad"
                >
                  <a class="href">{{ cbed.deficit_by_sclad }} </a>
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
                    text="Заказано"
                    type="green"
                  />
                  <YBadges v-else text="Просрочено" type="red" />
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
                    :modelValue="cbed?.my_kolvo || cbed.min_remaining * 3"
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
                  class="table-yui-kit__td"
                  data-testid="DeficitCbed-TableBody-RealStock"
                >
                  {{
                    cbed.production_ordered +
                    cbed.quantity -
                    cbed.deficit_by_sclad
                  }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <YButton
        class="deficit-cbed__start-button"
        size="small"
        disabled
        @click="start"
        data-testid="DeficitCbed-StartButton"
      >
        Запустить в производство
      </YButton>
      <ModalStartProduction
        v-if="state.parametrs"
        :key="state.startProductionModalKey"
        :parametrs="state.parametrs"
        :acess="state.hasAcess"
        @unmount="unmount_start_production"
        :data-testid="`DeficitCbed-StartProductionModal${state.startProductionModalKey}`"
      />
      <ModalDescription
        v-if="state.showDescriptionModal"
        :open-modal="state.showDescriptionModal"
        :parametrs="state.description"
        :data-testid="`DeficitCbed-DescriptionModal`"
        @close="state.showDescriptionModal = false"
      />
      <ModalNormTimeOperation
        v-if="state.showNormTimeOperation"
        :key="state.normTimeOperationKey"
        :izdelie="state.selectIzd"
        :type="ActionEntityTypes.cbed"
        :data-testid="`DeficitCbed-NormTimeOperationModal${state.normTimeOperationKey}`"
      />
      <ModalCbed
        :id="state.parametrsCbed"
        v-if="state.parametrsCbed"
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
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction';
//import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalNormTimeOperation from '@/components/Sclad/ModalNormTimeOperation';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import { reactive, watch, computed, onBeforeMount, onBeforeUnmount } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import {
  ActionEntityTypes,
  dateToFormat,
  EntityTypes,
  enumDeficit,
  IzdType,
  ModelShipments,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { deficitTableItems } from './deficit-table-items';
import { toPascalCase } from '@/utils';

const cbedStore = useCbedStore();
const authStore = useAuthStore();

const state = reactive({
  searchString: '',
  cbedIds: [],
  myKolvo: {},
  shipmentId: null,

  parametrs: null,
  startProductionModalKey: random(1, 888),

  showDescriptionModal: false,
  description: '',

  toProductionArr: [],
  shipmentKey: null,
  assemblyWorkings: [],

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),

  openPopover: {},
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
  modalNeedShipKey: null,
  allCbed: computed(() => cbedStore.allCbed),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
  ),
  isShowShipments: false
});

watch(
  () => state.selectEnumStatus,
  async () => {
    clearPaginationData();
    cbedStore.clearAllCbed();
    await updateData();
  }
);

watch(
  () => state.selectEnumDeficit,
  async () => {
    clearPaginationData();
    cbedStore.clearAllCbed();
    await updateData();
  }
);

// const shipmentListRef = ref(null);

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const unmount_start_production = data => {
  if (!data) return;
  state.toProductionArr.forEach(el => {
    el.production_ordered += Number(el?.my_kolvo) || 0;
  });
};

const returnFirstDate = (shipment: ModelShipments, key: string): string =>
  shipment?.[key] ? dateToFormat(shipment?.[key]) : '-';

watch(
  () => state.searchString,
  async (str: string): Promise<void> => {
    clearPaginationData();
    cbedStore.clearAllCbed();
    state.searchString = str;
    state.toProductionArr = [];
    await fetchDeficit();
  }
);

const start = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите СБ и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.cbed
  };
  state.startProductionModalKey = random(1, 999);
};

const openDescription = (description: string): void => {
  state.showDescriptionModal = true;
  state.description = description;
};

/*
const normTimeOperation = () => {
  if (!state.selectIzd || !state.selectIzd?.id)
    return showMessage('', 'Для начала выберите СБ', 'w');

  state.showNormTimeOperation = true;
  state.normTimeOperationKey = random(1, 999);
};
*/

const returnShipmentsDateModal = async izd => {
  if (!izd.id) return false;
  state.typeForShipment = EntityTypes.cbed;
  state.idForSchipment = izd.id;

  state.shipmentKey = random(1, 999);
};

/*
const toProduction = (izd, e) => {
  e.classList.toggle('checkbox_block_select');
  let check = true;
  for (const izdd of state.toProductionArr) {
    if (izdd.id === izd.id) {
      state.toProductionArr = state.toProductionArr.filter(
        iz => iz.id != izd.id
      );
      check = false;
    }
  }
  if (check) state.toProductionArr.push(izd);
};
*/

const setIzdels = izd => {
  state.selectIzd = izd;
};

// const alt = e => {
//   if (!state.selectIzd)
//     return showMessage(
//       '',
//       'Для начала выберите Изделие, иначе данные не сохранятся!',
//       'w'
//     );
//   state.selectIzd.my_kolvo = e.innerText;
// };

const selectFilter = (
  select: statusWorkingsDeficit | enumDeficit,
  value: statusWorkingsDeficit | enumDeficit
): void => {
  select = value;
};

const formulaOfOrdered = (cbed): boolean => {
  return (
    cbed.production_ordered > 0 &&
    cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad >=
      cbed.min_remaining
  );
};

/*
const selectAllItem = async () => {
  if (state.toProductionArr.length < state.allCbed.length) {
    state.toProductionArr = [];

    cbedStore.clearAllCbed();
    await updateData();

    state.toProductionArr = state.allCbed;
    document
      .querySelectorAll('#defcb_table .checkbox_block')
      .forEach(el => el.classList.add('checkbox_block_select'));
  } else {
    state.toProductionArr = [];
    document
      .querySelectorAll('#defcb_table .checkbox_block')
      .forEach(el => el.classList.remove('checkbox_block_select'));
  }
};
*/

const showInformIzdel = id => {
  if (!id) return false;
  state.parametrsCbed = id;
};

const openNeedsShipmentsToSclad = izd => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Сборка не выбрана', 'w');

  state.modalNeedShipKey = random(1, 999);
};

/*
const toSetOrders = async shipment => {
  clearPaginationData();
  state.cbedIds = shipment.cbed_ids;
  state.shipmentId = shipment.id;
  cbedStore.clearAllCbed();
  await updateData();
  state.loader = false;
};

const toSetOrdersAss = async work => {
  clearPaginationData();
  cbedStore.clearAllCbed();
  state.cbedIds = work.cbed_ids;
  state.shipmentId = null;
  await updateData();
};
*/

const fetchDeficit = async (): Promise<void> => {
  await cbedStore.fetchDeficit({
    stautsWorking: state.selectEnumStatus,
    statusDeficit: state.selectEnumDeficit,
    cbedIds: state.cbedIds,
    shipmentId: state.shipmentId,
    searchString: state.searchString
  });
};

const updateData = async () => {
  state.loader = true;
  await fetchDeficit();
  state.loader = false;
};

const clearPaginationData = () => {
  state.searchString = '';
};

/*
const clearAllCbed = async () => {
  state.loader = true;
  clearPaginationData();
  state.cbedIds = [];
  state.shipmentId = null;
  cbedStore.clearAllCbed();
  await updateData();
  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllCbed();
};
*/

onBeforeMount(async () => {
  state.loader = true;
  cbedStore.clearAllCbed();
  await updateData();

  state.statusWorkings = [
    {
      label: 'Отгружено',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Удалено',
      value: statusWorkingsDeficit.notOrder,
      type: 'pink'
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

  state.loader = false;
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
  & .deficit-cbed__start-button {
    justify-self: end;
  }
}

.deficit-cbed__filters {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

.deficit-cbed__section {
  padding: 15px;
  background: var(--white);
  border-radius: 10px;
  overflow-x: hidden;
  min-width: calc(100vw - 265px);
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
  width: 100%;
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
</style>
