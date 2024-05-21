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
      <Pagination
        :len="state.count_pagination"
        style="margin-top: 10px"
        @unmount="unmount_pagination"
      />
      <div style="width: fit-content">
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
          <button class="btn-small" @click="clearFiltersF">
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
import { reactive, onMounted, computed } from 'vue';
import { useShipmentStore } from '@/stores/shipments';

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
  val_search_str: null,
  new_request_for_table: 0,
  getShipments: computed(() => shipmentsStore.getShipments),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  )
});

const unmount_table_shipments = sh => {
  state.select_shipments = sh;
};

const unmount_datepicter_range = async range => {
  state.key_data_pickter = random(1, 999);
  state.range = range;

  await updateData();
};

const unmount_sort_status = async val => {
  state.val_sort_status = val;
  await updateData();
};

const unmount_sort_buyer = async num => {
  state.val_sort_buyer_id = num;
  await updateData();
};

const unmount_table_search = async str => {
  state.val_search_str = str ? str : null;
  await updateData();
};

const unmount_pagination = async el => {
  state.loader = true;

  state.val_change_offset = el;
  await updateData();

  state.status_sort_key = random(1, 999);
  state.new_request_for_table = random(1, 999);
  state.key_data_pickter = random(1, 999);

  state.loader = false;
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

const updateData = async () => {
  state.loader = true;

  state.count_pagination = await shipmentsStore.fetchShipmentsStatusCount({
    status: state.val_sort_status,
    date_range: state.range,
    buyer_id: state.val_sort_buyer_id,
    search_str: state.val_search_str
  });

  await shipmentsStore.fetchAllShipmentsPagination({
    offset: state.val_change_offset,
    status: state.val_sort_status,
    date_range: state.range,
    buyer_id: state.val_sort_buyer_id,
    search_str: state.val_search_str
  });

  state.loader = false;
};

onMounted(async () => {
  state.loader = true;

  await updateData();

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
</style>
