<template>
  <div>
    <div class="shipments_filter">
      <YCalendar
        is-range
        @change="unmount_datepicter_range"
        :range="state.range"
      />
      <!--      <DatePicterRange-->
      <!--        @unmount_handler="unmount_datepicter_range"-->
      <!--        v-if="state.key_data_pickter"-->
      <!--        :set_ranges="state.range"-->
      <!--      />-->
      <FilterType
        :selected-values="state.status"
        title="Статус:"
        is="statusType"
        @change="unmountSortStatus"
      />
      <SortBuyer :key="state.sort_buyer_key" @unmount="unmount_sort_buyer" />
      <YButton @click="clearAllFilters" disabled pill>Сбросить</YButton>
    </div>
    <div class="shipments_block">
      <ShipmentsTable
        :isShowPlus="props.isShowPlus"
        :isShowKitRemnants="props.isShowKitRemnants"
        ref="shipmentsTableRef"
        :range="state.rangeToTable"
        :is_print="props.is_print"
        :shipmentStatus="state.status"
        :shipment_sclad="true"
        :buyer_id="state.buyerId"
        @unmount_sh_complit="unmount_sh_complit"
        @unmount="unmount_table_shipments"
      />
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import SortBuyer from '@/components/IssueShipment/SortBuyer';
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable';
import { reactive, onMounted, watch, ref } from 'vue';
import { IShipmentsTableBlockProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@sep-erp-server/zod-shared';
import FilterType from '@/UI/FilterType.vue';

const emit = defineEmits(['unmount_select_shipment']);
const props = withDefaults(defineProps<IShipmentsTableBlockProps>(), {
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
  range: null,
  rangeToTable: null,
  buyerId: null
});

const shipmentsTableRef = ref(null);
watch(
  () => state.range,
  async (newValue, oldValue) => {
    console.log(newValue);
    if (
      String(newValue?.start) !== String(oldValue?.start) ||
      String(newValue?.end) !== String(oldValue?.end)
    ) {
      // state.rangeToTable = newValue;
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

const unmount_datepicter_range = range => {
  if (range.start && range.end) {
    state.range = range;
  }
};

const unmountSortStatus = async val => {
  if (val.length > 0) {
    state.status = val;
  } else {
    state.status = [
      statusShipment.order,
      statusShipment.overbue,
      statusShipment.ban,
      statusShipment.done
    ];
  }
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
  state.loader = false;
});
defineExpose({
  shipmentComplit
});
</script>

<style scoped>
.shipments_filter {
  display: flex;
  margin-top: 15px;
  height: 44px;
  gap: 10px;
}

.shipments_block {
  margin-top: 15px;
}

.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}

:deep(.date-picker-yui-kit__header .small) {
  padding: 0;
  min-height: 24px;
}
</style>
