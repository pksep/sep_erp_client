<template>
  <div data-testid="ShipmentsTableBlock-root">
    <div data-testid="ShipmentsTableBlock-header-container">
      <div
        class="block header_block"
        data-testid="ShipmentsTableBlock-header-block"
      >
        <DatePicterRange
          @unmount_handler="unmount_datepicter_range"
          v-if="state.key_data_pickter"
          :set_ranges="state.range"
          data-testid="ShipmentsTableBlock-date-picker-range"
        />
        <strong
          style="margin-left: 10px"
          data-testid="ShipmentsTableBlock-status-filter-label"
          >Фильтр по статусу:
        </strong>
        <SortStatus
          :key="state.status_sort_key"
          :status_on="[statusShipment.order, statusShipment.overbue]"
          @unmount="unmount_sort_status"
          data-testid="ShipmentsTableBlock-sort-status"
        />
        <SortBuyer
          :key="state.sort_buyer_key"
          @unmount="unmount_sort_buyer"
          data-testid="ShipmentsTableBlock-sort-buyer"
        />
        <button
          class="btn-small"
          @click="clearAllFilters"
          data-testid="ShipmentsTableBlock-clear-filters-button"
        >
          Сбросить все фильтры
        </button>
      </div>
    </div>
    <div data-testid="ShipmentsTableBlock-table-container">
      <div style="width: 100%" data-testid="ShipmentsTableBlock-table-wrapper">
        <ShipmentsTable
          :is-sclad="props.isSclad"
          :is-show-plus="props.isShowPlus"
          :is-show-kit-remnants="props.isShowKitRemnants"
          ref="shipmentsTableRef"
          :range="state.rangeToTable"
          :is_print="props.is_print"
          :shipment-status="state.status"
          :shipment_sclad="true"
          :buyer_id="state.buyerId"
          @unmount_sh_complit="unmount_sh_complit"
          @unmount="unmount_table_shipments"
          data-testid="ShipmentsTableBlock-shipments-table"
        />
      </div>
    </div>

    <Loader v-if="state.loader" data-testid="ShipmentsTableBlock-loader" />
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
  sort_buyer_key: random(1, 999),
  status_sort_key: random(1, 999),
  status: [statusShipment.order, statusShipment.overbue],

  key_data_pickter: 0,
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

const unmount_table_shipments = sh => {
  state.selectShipments = sh;
  emit('unmount_select_shipment', sh);
};

/**
 * @TODO функция не реализована.
 * @date 22.07.2024
 */
const unmount_sh_complit = date => {
  console.log(date);
};

const unmount_datepicter_range = async range => {
  state.key_data_pickter = random(1, 999);
  state.range = range;
};

const unmount_sort_status = async val => {
  state.status = val;
};

const unmount_sort_buyer = async num => {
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
  state.sort_buyer_key = random(1, 999);
  state.status_sort_key = random(1, 999);
  state.range = null;
  shipmentsTableRef.value.clearAllFilters();
};
onMounted(async () => {
  state.loader = true;
  state.status_sort_key = random(1, 999);
  state.key_data_pickter = random(1, 999);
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
