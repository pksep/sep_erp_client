<template>
  <div>
    <div class="shipments_filter">
      <YCalendar
        is-range
        @change="unmount_datepicter_range"
        :range="state.rangeToTable"
      />
      <FilterType
        :selected-values="state.status"
        title="Статус:"
        is="statusType"
        @change="unmountSortStatus"
        :max-show-count="1"
      />
      <FilterSelect
        title="Покупатели: "
        :selected-label="state.selectedBuyer?.name"
        @click="state.showBuyersModal = true"
        @clear="clearSelectedBuyer"
      />
      <YButton @click="clearAllFilters" pill>Сбросить</YButton>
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
        :buyer_id="state.selectedBuyer?.id"
        @unmount_sh_complit="unmount_sh_complit"
        @unmount="unmount_table_shipments"
      />
    </div>

    <ModalListBuyer
      v-if="state.showBuyersModal"
      :default-buyer="state.selectedBuyer"
      @unmount="state.showBuyersModal = false"
      @change="selectBuyer"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable';
import { reactive, ref } from 'vue';
import { IShipmentsTableBlockProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ModelCompany, statusShipment } from '@sep-erp-server/zod-shared';
import FilterType from '@/UI/FilterType.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';

const emit = defineEmits(['unmount_select_shipment']);
const props = withDefaults(defineProps<IShipmentsTableBlockProps>(), {
  is_print: false,
  isShowKitRemnants: false,
  isShowPlus: false
});
const state = reactive({
  showShipmentModal: false,
  showBuyersModal: false,
  selectedBuyer: null,
  selectShipments: null,
  loader: false,
  status: [statusShipment.order, statusShipment.overbue],
  rangeToTable: {
    start: new Date(),
    end: new Date(new Date().setDate(new Date().getDate() + 1))
  }
});

const shipmentsTableRef = ref(null);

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
    state.rangeToTable = range;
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

const selectBuyer = (buyer: ModelCompany) => {
  state.selectedBuyer = buyer;
};

const clearSelectedBuyer = () => {
  state.selectedBuyer = null;
};

const shipmentComplit = async (result = false) => {
  if (!result) return false;

  shipmentsTableRef.value.updateClearPagination();
  state.status = [statusShipment.done];
  state.loader = false;
};

const clearAllFilters = async () => {
  state.selectedBuyer = null;
  state.rangeToTable = { start: new Date(), end: new Date() };
  state.status = [statusShipment.order, statusShipment.overbue];
  shipmentsTableRef.value.clearAllFilters();
};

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
