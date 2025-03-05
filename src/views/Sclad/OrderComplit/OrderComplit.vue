<template>
  <div>
    <h3 data-testid="OrderComplit-Title-ShippedTasks">
      Отгруженные задачи
      <label style="color: black"
        >(всего: {{ state.getShComplitsCount }})</label
      >
    </h3>
    <div>
      <div class="block header_block">
        <DatePicterRange
          data-testid="OrderComplit-DatePicterRange-DateRange"
          @unmount="changeDatePicterRange"
        />
      </div>
    </div>
    <div>
      <div class="scroll-table" @scroll="callPagination">
        <table data-testid="OrderComplit-Table-ShippedTasks">
          <tbody class="fixed_table_85">
            <tr data-testid="OrderComplit-TableHeader-TableHeader">
              <th
                class="fix_size"
                style="width: 20px"
                data-testid="OrderComplit-TableCell-Number"
              >
                №
              </th>
              <th
                class="fix_size"
                data-testid="OrderComplit-TableCell-ActualShipmentDate"
              >
                Дата факт. отгрузки
              </th>
              <th
                class="fix_size"
                data-testid="OrderComplit-TableCell-ShipmentNumber"
              >
                Номер Отгрузки
              </th>
              <th class="fix_size" data-testid="OrderComplit-TableCell-Buyer">
                Покупатель
              </th>
              <th
                class="fix_size"
                data-testid="OrderComplit-TableCell-OrderNumberAndDate"
              >
                Номер и дата заказа
              </th>
              <th
                class="fix_size"
                data-testid="OrderComplit-TableCell-ProductArticle"
              >
                Артикул Изделия
              </th>
              <th
                class="fix_size"
                data-testid="OrderComplit-TableCell-ProductName"
              >
                Наименование Изделия
              </th>
              <th
                class="fix_size"
                data-testid="OrderComplit-TableCell-Complectation"
              >
                Комплектация
              </th>
              <th class="fix_size" data-testid="OrderComplit-TableCell-Note">
                Примечание
              </th>
            </tr>
            <tr data-testid="OrderComplit-TableRow-Search">
              <th colspan="9">
                <Search
                  data-testid="OrderComplit-Search-SearchBox"
                  :placeholder="'Поиск по Номеру заказа'"
                  @unmount="keySearch"
                />
              </th>
            </tr>
          </tbody>
          <tbody>
            <tr
              v-for="(sh_complit, inx) of state.getShComplits"
              :key="sh_complit.id"
              class="td-row"
              @click="
                e =>
                  setComplit(
                    sh_complit,
                    (e.target as HTMLElement).parentElement
                  )
              "
              @dblclick="openComplitModal(sh_complit)"
              :data-testid="`OrderComplit-TableRow-ShippedTask${sh_complit.id}`"
            >
              <td class="center" data-testid="OrderComplit-TableCell-Number">
                {{ inx + 1 }}
              </td>
              <td
                class="center"
                data-testid="OrderComplit-TableCell-ActualShipmentDate"
              >
                {{ dateToFormat(sh_complit.date_shipments_fakt) }}
              </td>
              <td
                class="center"
                data-testid="OrderComplit-TableCell-ShipmentNumber"
              >
                {{ sh_complit.number_complit }}
              </td>
              <td
                class="center fix_size"
                data-testid="OrderComplit-TableCell-Buyer"
              >
                {{ getBuyer(sh_complit?.shipments) }}
              </td>
              <td
                class="center fix_size"
                data-testid="OrderComplit-TableCell-OrderNumberAndDate"
              >
                {{ getNumberShipments(sh_complit?.shipments) }}
              </td>
              <td
                class="center fix_size"
                data-testid="OrderComplit-TableCell-ProductArticle"
              >
                {{ getProduct(sh_complit?.shipments)?.articl }}
              </td>
              <td
                class="center fix_size"
                data-testid="OrderComplit-TableCell-ProductName"
              >
                {{ getProduct(sh_complit?.shipments)?.name }}
              </td>
              <td
                class="center fix_size"
                data-testid="OrderComplit-TableCell-Complectation"
                @click="openComplectation(sh_complit?.shipments)"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  v-if="sh_complit?.shipments"
                  data-testid="OrderComplit-Image-ShowComplectation"
                />
                <p v-else data-testid="OrderComplit-Paragraph-NoComplectation">
                  Нет комплектации
                </p>
              </td>
              <!-- Комплектация -->
              <td class="center" data-testid="OrderComplit-TableCell-Note">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(sh_complit.description)"
                  class="link_img"
                  atl="Показать"
                  data-testid="OrderComplit-Image-ShowDescription"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <ModalDescription
      v-if="state.showDescriptionModal"
      :key="state.descriptionKey"
      :parametrs="state.description"
      :data-testid="`OrderComplit-ModalDescription-DescriptionModal${state.descriptionKey}`"
    />

    <ModalKomplect
      v-if="state.selectShipment?.id"
      :key="state.komplect_generate_key"
      :shipment-id="state.selectShipment?.id"
      :shipments="state.selectShipment"
      :data-testid="`OrderComplit-ModalKomplect-ComplectationModal${state.selectShipment?.id}`"
    />
    <ModalShComlitUpdate
      v-if="state.selected_complit"
      :key="state.shipment_key"
      :complit="state.selected_complit"
      @unmount="unmount_complit_modal"
      :data-testid="`OrderComplit-ModalShComlitUpdate-UpdateModal${state.shipment_key}`"
    />
    <Loader data-testid="OrderComplit-Loader-Loading" v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import DatePicterRange from '@/UI/DatePicterRange';
import ModalDescription from '@/UI/ModalDescription';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate';
import { reactive, computed } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { handleScroll } from '@/utils/pagination';
import {
  dateToFormat,
  dateToTimestampFormat
} from '@sep-erp-server/zod-shared';

const shipmentsStore = useShipmentStore();

const state = reactive({
  showShipmentModal: false,
  shipmentKey: random(1, 999),
  selectShipment: null,
  loader: false,
  isScrolling: false,
  tr: null,
  page: 0,
  searchString: '',
  dateRange: { start: dateToFormat(new Date()), end: dateToFormat(new Date()) },
  showDescriptionModal: false,
  descriptionKey: random(1, 999),
  description: '',

  komplect_generate_key: random(1, 999),

  shipment_key: random(1, 999),
  selected_complit: null,
  getShComplits: computed(() => shipmentsStore.getShComplits),
  getShComplitsCount: computed(() => shipmentsStore.getShComplitsCount)
});

const unmount_complit_modal = async () => {
  state.loader = true;
  await keySearch('');
  state.loader = false;
};

const getBuyer = (ship = []) => {
  if (!ship.length) return 'На склад';
  return ship[0]?.buyer?.name || 'На склад';
};

const getNumberShipments = (ship = []) => {
  if (!ship.length) return 'Нет заказа';
  for (const item of ship) {
    if (item.number_order) return item.number_order;
  }
  return 'Нет номера';
};

const getProduct = (ship = []) => {
  if (!ship.length)
    return {
      name: '-',
      articl: '-'
    };
  return {
    name: ship[0]?.product?.name || '-',
    articl: ship[0]?.product?.articl || '-'
  };
};

const keySearch = async str => {
  state.loader = true;
  clearPaginationData();
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const setComplit = (complit, e) => {
  state.selected_complit = complit;
  state.tr = eSelectSpan(state.tr, e);
};

const openComplectation = sh => {
  state.komplect_generate_key = random(1, 999);
  state.selectShipment = sh[0];
};

const openComplitModal = sh_complit => {
  if (!sh_complit) return showMessage('', 'Выберите отгрузку', 'w');
  state.selected_complit = sh_complit;
  state.shipment_key = random(1, 999);
};

const changeDatePicterRange = async val => {
  if (
    String(val.end) !== String(state.dateRange.end) ||
    String(val.start) !== String(state.dateRange.start)
  ) {
    clearPaginationData();
    state.dateRange = val;
    await updateData();
  }
};

const clearPaginationData = () => {
  state.page = 0;
  state.searchString = '';
  shipmentsStore.clearShipmentsComplit();
};

const updateData = async () => {
  await shipmentsStore.fetchShComplitPagination({
    page: state.page,
    searchString: state.searchString,
    dateRange: {
      start: dateToTimestampFormat(state.dateRange.start, false),
      end: dateToTimestampFormat(state.dateRange.end)
    }
  });
};

const paginationFetch = async () => {
  if (state.getShComplits.length) {
    state.loader = true;
    state.page += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getShComplitsCount,
    allFilesLength: state.getShComplits.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};
</script>

<style scoped>
.komplect_p {
  margin: 0px;
  display: flex;
  justify-content: space-between;
}
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}
.komplect_td {
  padding: 0px !important;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.kol {
  width: 30px;
  justify-content: center;
  align-items: center;
  display: flex;
}

.scroll-table {
  width: 1100px;
  height: 70vh !important;
  overflow-y: scroll;
}

.prod_name {
  width: 100px;
  height: fit-content;
  text-align: start;
}
.fix_size {
  width: 100px;
  word-break: break-all;
}
.pretable {
  width: 1100px;
}
.pretable > table {
  width: 1100px;
}
</style>
