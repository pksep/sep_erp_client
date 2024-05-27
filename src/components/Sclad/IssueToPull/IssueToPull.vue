<template>
  <div>
    <h3>Склад: Задачи на отгрузку</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange
          @unmount="unmount_datepicter_range"
          v-if="state.key_data_pickter"
          :set_ranges="state.range"
        />
        <strong style="margin-left: 10px">Фильтр по статусу: </strong>
        <SortStatus
          :key="state.status_sort_key"
          @unmount="unmount_sort_status"
        />
        <SortBuyer :key="state.sort_buyer_key" @unmount="unmount_sort_buyer" />
      </div>
    </div>
    <div>
      <div
        style="width: fit-content"
        class="scroll-table"
        @scroll="callPagination"
      >
        <TableShipmentsSclad
          :is_print="state.is_print"
          :key="state.new_request_for_table"
          :shipmentsArr="state.getShipments"
          :shipment_sclad="true"
          @unmount_sh_complit="unmount_sh_complit"
          @unmount="unmount_table_shipments"
          @unmount_search="unmount_table_search"
        />
      </div>
      <div class="container__out-btn-control">
        <div class="btn-control out-btn-control wh_70p">
          <button class="btn-small" @click="printPage">Печать</button>
          <button class="btn-small" @click="clearAllFilters">
            Сбросить все фильтры
          </button>
          <button
            v-if="state.hasAcess"
            class="btn-small btn-add"
            @click="openShipment"
          >
            Отгрузить
          </button>
        </div>
      </div>
    </div>

    <Shipment
      v-if="state.showShipmentModal && state.select_shipments"
      :key="state.shipmentKey"
      :is_change_komplit="true"
      :shipments_id="state.select_shipments.id"
      @unmount="unmount_sh_complit"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import Shipment from './ShComlitModal';
import DatePicterRange from '@/UI/DatePicterRange';
import SortBuyer from '@/components/IssueShipment/SortBuyer';
import SortStatus from '@/components/IssueShipment/SortStatus';
import TableShipmentsSclad from '@/components/IssueShipment/TableComplectSclad';
import { useAuthStore } from '@/stores/auth.ts';
import { reactive, onMounted, computed, watch } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { handleScroll } from '@/js/pagination';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const state = reactive({
  showShipmentModal: false,
  shipmentKey: random(1, 999),
  select_shipments: null,
  loader: false,

  tr: null,
  is_print: false,
  sort_buyer_key: random(1, 999),
  status_sort_key: random(1, 999),
  status: '',

  key_data_pickter: 0,
  range: null,

  count_pagination: 0,
  val_change_offset: 0,
  val_sort_buyer_id: 0,
  val_sort_status: 'Просрочено,Заказано',
  val_search_str: '',
  new_request_for_table: 0,
  getShipmentsCount: computed(() => shipmentsStore.getShipmentsCount),
  getShipments: computed(() => shipmentsStore.getShipments),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  )
});
watch(
  () => state.range,
  async (newValue, oldValue) => {
    if (
      String(newValue?.start) !== String(oldValue?.start) ||
      String(newValue?.end) !== String(oldValue?.end)
    ) {
      state.loader = true;
      clearFiltersF();
      shipmentsStore.clearShipments();
      await updateData();
      state.loader = false;
    }
  }
);

const unmount_table_shipments = sh => {
  state.select_shipments = sh;
};

const unmount_datepicter_range = async range => {
  state.key_data_pickter = random(1, 999);
  state.range = range;
};

const unmount_sort_status = async val => {
  state.loader = true;
  clearFiltersF();
  shipmentsStore.clearShipments();
  state.val_change_offset = 0;
  state.val_sort_status = val;
  await updateData();
};

const unmount_sort_buyer = async num => {
  state.loader = true;
  clearFiltersF();
  shipmentsStore.clearShipments();
  state.val_change_offset = 0;
  state.val_sort_buyer_id = num;
  await updateData();
  state.loader = false;
};

const unmount_table_search = async str => {
  state.lader = true;
  clearFiltersF();
  shipmentsStore.clearShipments();
  state.val_change_offset = 0;
  state.val_search_str = str;
  await updateData();
  state.lader = false;
};

const openShipment = () => {
  if (!state.select_shipments || !state.select_shipments.id)
    return showMessage('', 'Для начала выберите задачу', 'w');

  state.showShipmentModal = true;
  state.shipmentKey = random(1, 999);
};

const printPage = () => {
  state.is_print = true;
  setTimeout(() => (state.is_print = false));
};

const unmount_sh_complit = async (result = false) => {
  if (!result) return false;

  state.loader = true;
  state.val_change_offset = 0;
  await updateData();

  state.status = 'Отгружено';
  state.status_sort_key = random(1, 999);
  state.loader = false;
};

const clearFiltersF = async () => {
  state.sort_buyer_key = random(1, 999);
  shipmentsStore.clearFilters();
  await unmount_sh_complit();
};
const clearAllFilters = async () => {
  clearFiltersF();
  shipmentsStore.clearShipments();
  state.loader = true;
  state.val_change_offset = 0;
  state.val_sort_status = 'Просрочено,Заказано';
  state.val_sort_buyer_id = 0;
  state.val_search_str = '';
  await updateData();
  state.loader = false;
};
const updateData = async () => {
  state.loader = true;
  await shipmentsStore.fetchShipmentsPagination({
    offset: state.val_change_offset,
    status: state.val_sort_status,
    date_range: state.range,
    buyer_id: state.val_sort_buyer_id,
    search_str: state.val_search_str
  });
  state.loader = false;
};
const paginationFetch = async () => {
  state.loader = true;
  state.val_change_offset += 1;
  await updateData();
  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  state.loader = true;
  handleScroll(
    event,
    paginationFetch,
    state.getShipmentsCount,
    state.getShipments.length,
    changeScroll,
    state.isScrolling,
    '.scroll-table',
    document
  );
  state.loader = false;
};
onMounted(async () => {
  state.loader = true;
  state.status_sort_key = random(1, 999);
  state.key_data_pickter = random(1, 999);
  state.new_request_for_table = random(1, 999);
  state.loader = false;
});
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
.kol {
  width: 30px;
  justify-content: center;
  align-items: center;
  display: flex;
}
.prod_name {
  width: 100px;
  height: fit-content;
  text-align: start;
}
.scroll-table {
  height: 90vh;
  overflow-y: scroll;
  direction: ltr;
  width: 100%;
}
</style>
