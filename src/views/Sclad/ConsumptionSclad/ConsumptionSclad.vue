<template>
  <BasePage class="consumption-sclad">
    <template #title>Расход со склада</template>

    <template #default>
      <div class="consumption-sclad__content">
        <div class="consumption-sclad__filters">
          <YCalendar
            is-range
            :range
            class="consumption-sclad__calendar"
            @change="handleRange"
          />

          <FilterType
            title="Заказчик"
            :options="stateTable.optionsType"
            v-model="stateTable.type"
            show-clear-button
            :multipy="false"
            class="consumption-sclad__customer"
          />
        </div>

        <div class="consumption-sclad__table-wrapper">
          <ConsumptionScladTable
            :orders="stateTable.items"
            class="consumption-sclad__table"
            @unmount-scroll="callPagination"
            @unmount-save-waybill="unmountChangeWaybill"
          />
        </div>

        <YButton disabled class="consumption-sclad__button" size="small">
          <template #left-icon>
            <YIcon
              class="consumption-sclad__icon"
              name="printer"
              width="16"
              height="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>

      <Loader
        v-if="stateNew.loader"
        data-testid="ConsumptionSclad-Loader-Main"
      />
    </template>
  </BasePage>

  <div class="main" data-testid="ConsumptionSclad-Main">
    <div class="left" data-testid="ConsumptionSclad-Left">
      <h3 data-testid="ConsumptionSclad-Title-WarehouseExpenditure">
        Расход со склада
      </h3>
      <div>
        <HeadFilter
          @unmount="unountFilter"
          data-testid="ConsumptionSclad-HeadFilter-Main"
        />
      </div>
      <div>
        <div
          class="scroll-table"
          data-testid="ConsumptionSclad-Div-ScrollTable"
        >
          <table data-testid="ConsumptionSclad-Table-Main">
            <tbody
              class="fixed_table_10"
              data-testid="ConsumptionSclad-Tbody-Headers"
            >
              <tr data-testid="ConsumptionSclad-Tr-Waybills">
                <th colspan="3" data-testid="ConsumptionSclad-Th-Waybills">
                  Накладные
                </th>
                <th colspan="6" data-testid="ConsumptionSclad-Th-OrderInfo">
                  Информация о заказе
                </th>
              </tr>
              <tr data-testid="ConsumptionSclad-Tr-ColumnHeaders">
                <th data-testid="ConsumptionSclad-Th-Number">№</th>
                <th data-testid="ConsumptionSclad-Th-Date">Дата</th>
                <th data-testid="ConsumptionSclad-Th-Basis">Основание</th>
                <th data-testid="ConsumptionSclad-Th-OrderNumber">№ Заказа</th>
                <th data-testid="ConsumptionSclad-Th-Kitting">Комплектация</th>
                <th data-testid="ConsumptionSclad-Th-EntityType">
                  Тип Сущности
                </th>
                <th data-testid="ConsumptionSclad-Th-Name">Наименование</th>
                <th data-testid="ConsumptionSclad-Th-Quantity">Кол-во</th>
                <th data-testid="ConsumptionSclad-Th-Customer">Заказчик</th>
              </tr>
              <tr data-testid="ConsumptionSclad-SearchRow">
                <td colspan="1" data-testid="ConsumptionSclad-Td-Search">
                  Поиск:
                </td>
                <td colspan="8" data-testid="ConsumptionSclad-Td-SearchField">
                  <Search
                    :placeholder="'Поиск по обозначению и наименованию'"
                    data-testid="ConsumptionSclad-Search-Main"
                  />
                </td>
              </tr>
            </tbody>
            <tbody
              v-for="(item, idx) of expenditureStore.getExpenditures"
              :key="item.id"
              :data-testid="`ConsumptionSclad-Tbody-DataRow${item.id}`"
            >
              <tr
                class="td-row"
                @click="
                  e =>
                    selectBases(item, (e.target as HTMLElement).parentElement)
                "
                data-testid="ConsumptionSclad-Tr-MainRow"
              >
                <td
                  :rowspan="item?.positions?.length + 1 || 1"
                  class="center"
                  data-testid="ConsumptionSclad-Td-Number"
                >
                  {{ idx + 1 }}
                </td>
                <td
                  :rowspan="item?.positions?.length + 1 || 1"
                  class="center"
                  data-testid="ConsumptionSclad-Td-Date"
                >
                  {{
                    new Date(item.createdAt)
                      .toLocaleString('ru-RU')
                      .split(',')[0]
                  }}
                </td>
                <td
                  :rowspan="item?.positions?.length + 1 || 1"
                  class="center"
                  data-testid="ConsumptionSclad-Td-Basis"
                >
                  {{ item?.basis }}
                </td>
              </tr>
              <tr
                v-for="position of item.positions"
                :key="position.id"
                class="td-row"
                @click="openPositioin(item, position)"
                :data-testid="`ConsumptionSclad-Tr-Position${position.id}`"
              >
                <td
                  class="center"
                  data-testid="ConsumptionSclad-Td-OrderNumber"
                >
                  {{ position.number_order || '-' }}
                </td>
                <td class="center" data-testid="ConsumptionSclad-Td-Kitting">
                  <img
                    src="@/assets/img/link.jpg"
                    @click.stop="openComplect(position)"
                    class="link_img"
                    alt="Show"
                    data-testid="ConsumptionSclad-Img-Kitting"
                  />
                </td>
                <td class="center" data-testid="ConsumptionSclad-Td-EntityType">
                  {{ renderEntityType(position.type) }}
                </td>
                <td class="center" data-testid="ConsumptionSclad-Td-Name">
                  {{ position?.name || '-' }}
                  <DiscontinuedIcon v-if="position?.discontinued" />
                </td>
                <td class="center" data-testid="ConsumptionSclad-Td-Quantity">
                  {{ position.kol }}
                </td>
                <td class="center" data-testid="ConsumptionSclad-Td-Customer">
                  {{ position.buyer || 'Склад' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          class="btn-control"
          data-testid="ConsumptionSclad-Div-ButtonControl"
        >
          <button class="btn-small" data-testid="ConsumptionSclad-Button-Print">
            Печать
          </button>
        </div>
      </div>
    </div>
  </div>
  <!-- <ModalExpendituresComplect
    :open="false"
    v-if="state.selectPosition"
    :key="state.complectPositionKey"
    :parent-id="state.selectPosition?.id"
    :parent-type="state.selectPosition?.type"
    :parent-quantity="state.selectPosition?.kol"
    :data-testid="`ConsumptionSclad-Modal-ExpendituresComplect${state.selectPosition?.id}`"
  /> -->
  <ModalShComlitUpdate
    v-if="state.selectedShComplit"
    :key="state.shComplitKey"
    :complit="state.selectedShComplit"
    :data-testid="`ConsumptionSclad-Modal-ShComlitUpdate${state.shComplitKey}`"
  />
  <ModalShipments
    :open="state.isShowShipmentModal"
    :id-shipments="state?.selectSh?.id"
    :data-testid="`ConsumptionSclad-Modal-Shipments${state?.selectSh?.id}`"
    @unmount-close="unmountCloseShipmentModal"
  />
  <ModalUpComing
    :open="state.isShowWaybill"
    :waybill_id="state.selectedWaybill"
    :data-testid="`ConsumptionSclad-Modal-Upcoming${state.selectedWaybill}`"
    @unmount-close="unmountCloseWaybillModal"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate';
import { onMounted, onUnmounted, reactive } from 'vue';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import HeadFilter from '@/components/Sclad/ConsumptionSclad/HeadFilter';
import { useExpenditureStore } from '@/stores/expenditure';
import { IHeadFilter } from './interfaces/filter';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import FilterType from '@/UI/Filters/FilterType.vue';
import useConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/extensions/use-consumption-sclad-table';
import ConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/ConsumptionScladTable.vue';

const expenditureStore = useExpenditureStore();
const {
  state: stateTable,
  range,
  handleRange,
  callPagination,
  fetchConsumptions,
  unmountChangeWaybill,
  resetFilters
} = useConsumptionScladTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          stateNew.loader = true;

          return await calle();
        } finally {
          stateNew.loader = false;
        }
      };
    }
  }
});

const stateNew = reactive<{
  loader: boolean;
}>({
  loader: false
});

const state = reactive({
  span: null,

  tr: null,

  loader: false,

  selectSh: null,
  isShowShipmentModal: false,

  selectedShComplit: null,
  shComplitKey: null,

  selectedWaybill: null,
  isShowWaybill: false,

  selectPosition: null,
  complectPositionKey: null,

  expenditureResponseFilter: {
    customer: null,
    page: 0
  }
});

const unountFilter = async (filter: IHeadFilter): Promise<void> => {
  state.expenditureResponseFilter.customer = filter.customer;
};

const renderEntityType = (val: string): any =>
  ({ cbed: 'Сб.', product: 'Изд.', detal: 'Деталь' })[val];

const unmountCloseWaybillModal = (): void => {
  state.isShowWaybill = false;
};

const selectBases = (item: any, e: HTMLElement): void => {
  if (item.sh_complit) {
    state.selectedShComplit = item.sh_complit;
    state.shComplitKey = random(1, 999);
  }

  if (item.waybill) {
    state.selectedWaybill = item.waybill_id;
    state.isShowWaybill = true;
  }

  state.tr = eSelectSpan(state.tr, e);
};

const openPositioin = (exp: any, position: any): void => {
  if (!exp?.sh_complit) return;

  state.selectSh = position;
  state.isShowShipmentModal = true;
};

const unmountCloseShipmentModal = (): void => {
  state.isShowShipmentModal = false;
};

const openComplect = (position: any): void => {
  state.selectPosition = position;
  state.complectPositionKey = random(1, 999);
};

onMounted(async () => {
  // await refreshRequst();
  await fetchConsumptions();
});

onUnmounted(() => {
  resetFilters();
});
</script>

<style scoped>
.scroll-table {
  height: 600px;
  width: 100%;
}
.left {
  width: 1200px;
}
.main {
  display: flex;
  width: 2000px;
}
.main > div {
  margin: 5px;
}
.right {
  width: 700px;
  overflow: scroll;
  height: max-content;
  padding-bottom: 100px;
}
table {
  width: 100%;
}
.span_td {
  display: flex;
  flex-direction: column;
}

/* ////////////////// */

.consumption-sclad {
}
.consumption-sclad__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.consumption-sclad__filters {
  display: flex;
  gap: 10px;
}

:deep(.consumption-sclad__calendar button button) {
  padding: 0;
  min-height: auto;
}

.consumption-sclad__customer {
}

.consumption-sclad__table-wrapper {
  padding: 12px;
  background-color: var(--white);
  border-radius: 10px;
}

.consumption-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}

.consumption-sclad__table {
  max-height: calc(100vh - 300px);
}

.consumption-sclad__button {
  align-self: flex-end;
}

.consumption-sclad__icon {
}
</style>
