<template>
  <section :data-testid="props.dataTestid">
    <div
      class="shipments_filter"
      :data-testid="`${props.dataTestid}-ShipmentsFilter`"
    >
      <YCalendar
        is-range
        @change="unmountDatepickerRange"
        :range="state.rangeToTable"
        :data-testid="`${props.dataTestid}-Calendar`"
      />
      <FilterType
        :selected-values="state.status"
        title="Статус:"
        is="statusType"
        @change="unmountSortStatus"
        :max-show-count="1"
        :data-testid="`${props.dataTestid}-FilterType`"
      />
      <FilterSelect
        title="Покупатели: "
        :selected-label="state.selectedBuyer?.name"
        :is-open-modal="state.showBuyersModal"
        @click="state.showBuyersModal = true"
        @clear="clearSelectedBuyer"
        :data-testid="`${props.dataTestid}-FilterSelect`"
      />
      <YButton
        @click="clearAllFilters"
        pill
        size="small"
        :disabled="state.isClearDisabled"
        :data-testid="`${props.dataTestid}-Clear`"
        >Сбросить</YButton
      >
    </div>
    <div
      class="shipments_block"
      :data-testid="`${props.dataTestid}-ShipmentsBlock`"
    >
      <div class="shipments-table-block__table-wrapper">
        <ShipmentsTable
          class="shipments-table-block__table"
          :is-show-plus="props.isShowPlus"
          :is-show-kit-remnants="props.isShowKitRemnants"
          ref="shipmentsTableRef"
          :buyer-id="state.selectedBuyer?.id || 0"
          :data-testid="`${props.dataTestid}-ShipmentsTable`"
          :range="state.rangeToTable"
          :is-print="props.isPrint"
          :shipment-status="state.status"
          :shipment-sclad="true"
          :is-sclad="props.isSclad"
          @unmount="unmountTableShipments"
        />
      </div>
    </div>

    <ModalListBuyer
      v-if="state.showBuyersModal"
      :default-buyer="state.selectedBuyer"
      @unmount="state.showBuyersModal = false"
      @change="selectBuyer"
      :data-testid="`${props.dataTestid}-ModalListBuyer`"
    />

    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
  </section>
</template>

<script setup lang="ts">
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable.vue';
import { reactive, ref } from 'vue';
import { IShipmentsTableBlockProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ModelCompany, statusShipment } from '@sep-erp-server/zod-shared';
import FilterType from '@/UI/FilterType.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import { areDatesEqual, getDefaultDate } from '@/utils';
import { watch } from 'vue';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { isEqual } from 'lodash';

const emit = defineEmits(['unmount-select-shipment']);
const props = withDefaults(defineProps<IShipmentsTableBlockProps>(), {
  isSclad: false,
  isPrint: false,
  isShowKitRemnants: false,
  isShowPlus: false,
  enableSelecting: false
});

const defaultRange = getDefaultDate(2020, 2030);
const defaultStatus = [statusShipment.order, statusShipment.overbue];

const state = reactive({
  showShipmentModal: false,
  showBuyersModal: false,
  selectedBuyer: null,
  selectShipments: null,
  isClearDisabled: true,
  loader: false,
  rangeToTable: {
    start: null,
    end: null
  },
  status: defaultStatus
});

const shipmentsTableRef = ref(null);

watch(
  () => [
    state.selectedBuyer,
    state.status,
    state.rangeToTable.end,
    state.rangeToTable.start
  ],
  () => {
    if (
      isEqual(defaultStatus, state.status) &&
      state.selectedBuyer === null &&
      areDatesEqual(
        getUTCDate(state.rangeToTable.end),
        getUTCDate(defaultRange.end)
      ) &&
      areDatesEqual(
        getUTCDate(state.rangeToTable.start),
        getUTCDate(defaultRange.start)
      )
    ) {
      state.isClearDisabled = true;
    } else {
      state.isClearDisabled = false;
    }
  }
);

const unmountDatepickerRange = range => {
  if (range) state.rangeToTable = range;
  state.isClearDisabled = false;
};

const unmountSortStatus = async val => {
  state.isClearDisabled = false;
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
  state.rangeToTable = {
    start: null,
    end: null
  };
  state.status = [statusShipment.order, statusShipment.overbue];
  state.isClearDisabled = true;
};

const unmountTableShipments = sh => {
  state.selectShipments = sh;
  emit('unmount-select-shipment', sh);
};

defineExpose({
  shipmentComplit
});
</script>

<style scoped>
.shipments_filter {
  display: flex;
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

.shipments-table-block__table-wrapper {
  padding: 15px;
  padding-bottom: 4px;
  background-color: var(--white);
  border-radius: 10px;
}

.shipments-table-block__table {
  height: calc(100vh - 304px);

  &:has(.is-sclad) {
    height: fit-content;
    max-height: calc(100vh - 319px);
  }
}
</style>
