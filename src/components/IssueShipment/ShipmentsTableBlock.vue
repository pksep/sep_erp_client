<template>
  <div data-testid="ShipmentsTableBlock-root">
    <div data-testid="ShipmentsTableBlock-HeaderContainer">
      <div
        class="block header_block"
        data-testid="ShipmentsTableBlock-HeaderBlock"
      >
        <DatePicterRange
          @unmount_handler="unmountDatepicterRange"
          v-if="state.keyDataPickter"
          :set_ranges="state.range"
          data-testid="ShipmentsTableBlock-DatePickerRange"
        />
        <strong
          style="margin-left: 10px"
          data-testid="ShipmentsTableBlock-StatusFilter-Label"
          >Фильтр по статусу:
        </strong>
        <SortStatus
          :key="state.status_sort_key"
          :status_on="[statusShipment.order, statusShipment.overbue]"
          data-testid="ShipmentsTableBlock-StatusFilter"
          @unmount="unmountSortStatus"
        />
        <SortBuyer
          :key="state.sortBuyerKey"
          @unmount="unmountSortBuyer"
          data-testid="ShipmentsTableBlock-SortBuyer"
        />

        <button
          class="btn-small"
          @click="clearAllFilters"
          data-testid="ShipmentsTableBlock-Clear-FiltersButton"
        >
          Сбросить все фильтры
        </button>
      </div>
    </div>
    <div data-testid="ShipmentsTableBlock-TableContainer">
      <div style="width: 100%" data-testid="ShipmentsTableBlock-Table-Wrapper">
        <ShipmentsTable
          :is-sclad="props.isSclad"
          :is-show-plus="props.isShowPlus"
          :is-show-kit-remnants="props.isShowKitRemnants"
          ref="shipmentsTableRef"
          :range="state.rangeToTable"
          :is_print="props.is_print"
          :shipment-status="state.status"
          :shipment_sclad="props.isSclad"
          :buyer_id="state.buyerId"
          data-testid="ShipmentsTableBlock-Shipments-Table"
          @unmount_sh_complit="unmountShComplit"
          @unmount="unmountTableShipments"
        />
      </div>
    </div>

    <Loader v-if="state.loader" data-testid="ShipmentsTableBlock-Loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import DatePicterRange from '@/UI/DatePicterRange';
import SortBuyer from '@/components/IssueShipment/SortBuyer';
import SortStatus from '@/components/IssueShipment/SortStatus';
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable';
import { reactive, onMounted, watch, ref } from 'vue';
import { IShipmentsTableBlockProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@sep-erp-server/zod-shared';

const emit = defineEmits(['unmount_select_shipment']);
const props = withDefaults(defineProps<IShipmentsTableBlockProps>(), {
  isSclad: false,
  is_print: false,
  isShowKitRemnants: false,
  isShowPlus: false
});
const state = reactive({
  showShipmentModal: false,
  selectShipments: null,
  loader: false,
  promtKeys: null,
  tr: null,
  sortBuyerKey: random(1, 999),
  status_sort_key: random(1, 999),
  status: [statusShipment.order, statusShipment.overbue],

  keyDataPickter: 0,
  range: null,
  rangeToTable: null,
  buyerId: null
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

const unmountTableShipments = sh => {
  state.selectShipments = sh;
  emit('unmount_select_shipment', sh);
};

/**
 * @TODO функция не реализована.
 * @date 22.07.2024
 */
const unmountShComplit = date => {
  console.log(date);
};

const unmountDatepicterRange = async range => {
  state.keyDataPickter = random(1, 999);
  state.range = range;
};

const unmountSortStatus = async val => {
  state.status = val;
};

const unmountSortBuyer = async num => {
  state.buyerId = num;
};

const shipmentComplit = async (result = false) => {
  if (!result) return false;

  shipmentsTableRef.value.updateClearPagination();
  state.status = [statusShipment.done];
  state.status_sort_key = random(1, 999);
  state.loader = false;
};

const clearAllFilters = async () => {
  state.sortBuyerKey = random(1, 999);
  state.status_sort_key = random(1, 999);
  state.range = null;
  shipmentsTableRef.value.clearAllFilters();
};
onMounted(async () => {
  state.loader = true;
  state.status_sort_key = random(1, 999);
  state.keyDataPickter = random(1, 999);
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
