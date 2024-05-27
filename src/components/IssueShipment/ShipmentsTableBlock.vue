<template>
  <div>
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
        <button class="btn-small" @click="clearAllFilters">
          Сбросить все фильтры
        </button>
      </div>
    </div>
    <div>
      <div style="width: fit-content">
        <ShipmentsTable
          ref="shipmentsTableRef"
          :range="state.rangeToTable"
          :is_print="props.is_print"
          :key="state.new_request_for_table"
          :shipmentStatus="state.val_sort_status"
          :shipmentsArr="state.getShipments"
          :shipment_sclad="true"
          :buyer_id="state.val_sort_buyer_id"
          @unmount_sh_complit="unmount_sh_complit"
          @unmount="unmount_table_shipments"
        />
      </div>
      <!-- <div class="container__out-btn-control">
        <div class="btn-control out-btn-control wh_70p">
          <div class="btn-sub-group" v-if="state.hasAcess">
            <button
              v-if="props.isShowArchiveButton"
              class="btn-small btn-del"
              @click="() => (state.promtKeys = random(1, 999))"
            >
              В Архив</button
            ><button
              v-if="props.isShowEditButton"
              class="btn-small"
              @click="edit"
            >
              Изменить
            </button>
            <button
              v-if="props.isShowCreateButton"
              class="btn-small btn-add"
              @click="router.push(`/addorder/false/false/${0}`)"
            >
              Создать заказ
            </button>
          </div>
          <button class="btn-small" @click="printPage">Печать</button>

          <button
            v-if="state.hasAcess && props.isShowShipmentButton"
            class="btn-small btn-add"
            @click="openShipment"
          >
            Отгрузить
          </button>
        </div>
      </div> -->
    </div>

    <!-- <Shipment
      v-if="state.showShipmentModal && state.selectShipments"
      :key="state.shipmentKey"
      :is_change_komplit="true"
      :shipments_id="state.selectShipments.id"
      @unmount="unmount_sh_complit"
    /> -->
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import { random } from 'lodash';
// import { showMessage } from '@/js/';
// import Shipment from '@/components/Sclad/IssueToPull/ShComlitModal';
import DatePicterRange from '@/UI/DatePicterRange';
import SortBuyer from '@/components/IssueShipment/SortBuyer';
import SortStatus from '@/components/IssueShipment/SortStatus';
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable';
// import { useAuthStore } from '@/stores/auth.ts';
import { reactive, onMounted, watch, ref } from 'vue';
// import { useRouter } from 'vue-router';

// import { useShipmentStore } from '@/stores/shipments';

// const shipmentsStore = useShipmentStore();
// const authStore = useAuthStore();
// const router = useRouter();

const emit = defineEmits(['unmount_select_shipment']);
const props = defineProps({
  is_print: {
    type: Boolean,
    default: false
  }
});
const state = reactive({
  showShipmentModal: false,
  //   shipmentKey: random(1, 999),
  selectShipments: null,
  loader: false,
  promtKeys: null,
  tr: null,
  sort_buyer_key: random(1, 999),
  status_sort_key: random(1, 999),
  status: '',

  key_data_pickter: 0,
  range: null,
  rangeToTable: null

  //   hasAcess: computed(() =>
  //     authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  //   )
});

const shipmentsTableRef = ref(null);
watch(
  () => state.range,
  async (newValue, oldValue) => {
    if (
      String(newValue?.start) !== String(oldValue?.start) ||
      String(newValue?.end) !== String(oldValue?.end)
    ) {
      state.rangeToTable = newValue;
    }
  }
);

const unmount_table_shipments = sh => {
  state.selectShipments = sh;
  emit('unmount_select_shipment', sh);
};

const unmount_datepicter_range = async range => {
  state.key_data_pickter = random(1, 999);
  state.range = range;
};
const unmount_sort_status = async val => {
  state.val_sort_status = val;
};

// const unmount_promt = async result => {
//   state.promtKeys = null;
//   state.loader = true;
//   if (result) await archive();
//   state.loader = false;
// };

const unmount_sort_buyer = async num => {
  state.val_sort_buyer_id = num;
};

// const openShipment = () => {
//   if (!state.selectShipments || !state.selectShipments.id)
//     return showMessage('', 'Для начала выберите задачу', 'w');

//   state.showShipmentModal = true;
//   state.shipmentKey = random(1, 999);
// };

const shipmentComplit = async (result = false) => {
  if (!result) return false;

  shipmentsTableRef.value.updateClearPagination();
  state.status = 'Отгружено';
  state.status_sort_key = random(1, 999);
  state.loader = false;
};

// const archive = async () => {
//   if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');
//   state.loader = true;
//   await shipmentsStore.fetchDeleteShipments(state.selectShipments.id);
//   state.loader = false;
// };

const clearAllFilters = async () => {
  state.sort_buyer_key = random(1, 999);
  state.status_sort_key = random(1, 999);
  shipmentsTableRef.value.clearAllFilters();
};
onMounted(async () => {
  state.loader = true;
  state.status_sort_key = random(1, 999);
  state.key_data_pickter = random(1, 999);
  state.new_request_for_table = random(1, 999);
  state.loader = false;
});
defineExpose({
  shipmentComplit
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
