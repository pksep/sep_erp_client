<template>
  <section :data-testid="props.dataTestid">
    <div
      class="shipments_filter"
      data-tour-id="IssueShipment-Filters"
      :data-testid="`${props.dataTestid}-ShipmentsFilter`"
    >
      <YCalendar
        data-tour-id="IssueShipment-Filters-Calendar"
        is-range
        :data-testid="`${props.dataTestid}-Calendar`"
        :range="state.rangeToTable"
        @change="unmountDatepickerRange"
      />
      <FilterType
        is="statusType"
        data-tour-id="IssueShipment-Filters-Status"
        title="Статус:"
        :data-testid="`${props.dataTestid}-FilterType`"
        :max-show-count="1"
        :selected-values="state.status"
        @change="unmountSortStatus"
      />
      <FilterSelect
        data-tour-id="IssueShipment-Filters-Buyer"
        title="Покупатели: "
        :data-testid="`${props.dataTestid}-FilterSelect`"
        :is-open-modal="state.showBuyersModal"
        :selected-label="state.selectedBuyer?.name"
        @clear="clearSelectedBuyer"
        @click="state.showBuyersModal = true"
      />
      <YBaseFilter
        v-if="props.isSclad"
        class="shipments_filter__warehouse-readiness"
        default-option="Все"
        title="План. готовн. склада: "
        is-posible-to-clear
        is-search
        :data-testid="`${props.dataTestid}-WarehouseReadinessDateFilter`"
        :model-value="
          state.warehouseReadinessDateFilter ===
          WarehouseReadinessDateFilterEnum.all
            ? ''
            : state.warehouseReadinessDateFilter
        "
        :options="warehouseReadinessDateFilterOptions"
        @change="unmountWarehouseReadinessDateFilter"
      />
      <YButton
        data-tour-id="IssueShipment-Filters-Clear"
        size="small"
        pill
        :data-testid="`${props.dataTestid}-Clear`"
        :disabled="isClearDisabled"
        @click="clearAllFilters"
        >Сбросить</YButton
      >
    </div>
    <div
      class="shipments_block"
      :data-testid="`${props.dataTestid}-ShipmentsBlock`"
    >
      <div class="shipments-table-block__table-wrapper">
        <ShipmentsIssueTable
          v-if="!props.isSclad"
          ref="shipmentsTableRef"
          class="shipments-table-block__table"
          :buyer-id="state.selectedBuyer?.id ?? props.buyerId ?? 0"
          :data-testid="`${props.dataTestid}-ShipmentsTable`"
          :is-sclad="props.isSclad"
          :is-show-kit-remnants="props.isShowKitRemnants"
          :is-show-plus="props.isShowPlus"
          :range="state.rangeToTable"
          :search-string="props.searchString"
          :shipment-status="state.status"
          @unmount="unmountTableShipments"
          @unmount-search="handleSearchUpdate"
        />

        <ShipmentsIssuePullTable
          v-else
          ref="shipmentsTableRef"
          class="shipments-table-block__table"
          :buyer-id="state.selectedBuyer?.id ?? props.buyerId ?? 0"
          :data-testid="`${props.dataTestid}-ShipmentsTable`"
          :is-sclad="props.isSclad"
          :is-show-kit-remnants="props.isShowKitRemnants"
          :is-show-plus="props.isShowPlus"
          :range="state.rangeToTable"
          :search-string="props.searchString"
          :shipment-sclad="true"
          :shipment-status="state.status"
          :warehouse-readiness-date-filter="state.warehouseReadinessDateFilter"
          @unmount="unmountTableShipments"
          @unmount-search="handleSearchUpdate"
        />
      </div>
    </div>

    <ModalListBuyer
      v-if="state.showBuyersModal"
      :data-testid="`${props.dataTestid}-ModalListBuyer`"
      :default-buyer="state.selectedBuyer"
      @change="selectBuyer"
      @unmount="state.showBuyersModal = false"
    />

    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  IShipmentsTableBlockEmit,
  IShipmentsTableBlockProps
} from '@/components/IssueShipment/interfaces/interfaces';
import { ModelCompany, statusShipment } from '@pksep/zod-shared';
import FilterType from '@/UI/FilterType.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import { isEqual } from 'lodash';
import { type IRangeForDatePicker } from '@pksep/yui';
import ShipmentsIssueTable from '@/components/IssueShipment/ShipmentsIssueTable.vue';
import ShipmentsIssuePullTable from '@/components/IssueShipment/ShipmentsIssuePullTable.vue';
import useCompany from '@/api/company';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import {
  getWarehouseReadinessDateFilter,
  WarehouseReadinessDateFilterEnum,
  warehouseReadinessDateFilterOptions
} from '@/utils/filters/warehouse-readiness-date-filter';

const emit = defineEmits<IShipmentsTableBlockEmit>();
const props = withDefaults(defineProps<IShipmentsTableBlockProps>(), {
  isSclad: false,
  isShowKitRemnants: false,
  isShowPlus: false,
  enableSelecting: false,
  buyerId: null,
  range: () => ({
    start: null,
    end: null
  }),
  searchString: '',
  warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum.all,
  shipmentStatus: () => [statusShipment.order, statusShipment.overbue]
});

const defaultStatus = [statusShipment.order, statusShipment.overbue];
const { fetchOneCompany } = useCompany();

const state = reactive({
  showShipmentModal: false,
  showBuyersModal: false,
  selectedBuyer: null as ModelCompany | null,
  selectShipments: null,
  loader: false,
  // Начальные фильтры поднимаем из query через route props.
  rangeToTable: props.range,
  status: props.shipmentStatus,
  warehouseReadinessDateFilter: props.warehouseReadinessDateFilter
});

const shipmentsTableRef = ref(null);

const isClearDisabled = computed(
  () =>
    isEqual(defaultStatus, state.status) &&
    !state.selectedBuyer &&
    !state.rangeToTable.end &&
    !state.rangeToTable.start &&
    state.warehouseReadinessDateFilter === WarehouseReadinessDateFilterEnum.all
);

const unmountDatepickerRange = (range: IRangeForDatePicker): void => {
  if (!range) return;

  state.rangeToTable = range;
  emit('unmount-range', range);
};

const unmountSortStatus = async (val: statusShipment[]) => {
  if (val.length > 0) {
    state.status = val;
  } else {
    state.status = [
      statusShipment.order,
      statusShipment.overbue,
      statusShipment.ban,
      statusShipment.done,
      statusShipment.readyToShip
    ];
  }

  emit('unmount-shipment-status', state.status);
};

const selectBuyer = (buyer: ModelCompany) => {
  state.selectedBuyer = buyer;
  emit('unmount-buyer-id', buyer?.id || null);
};

const clearSelectedBuyer = () => {
  state.selectedBuyer = null;
  emit('unmount-buyer-id', null);
};

/**
 * Применяет выбранный вариант фильтра по плановой готовности склада.
 * @param value Значение, которое вернул одновыборный YBaseFilter.
 */
const unmountWarehouseReadinessDateFilter = (
  value: string | string[]
): void => {
  // Нормализуем значение компонента к общему контракту фильтра.
  state.warehouseReadinessDateFilter = getWarehouseReadinessDateFilter(value);
  emit(
    'unmount-warehouse-readiness-date-filter',
    state.warehouseReadinessDateFilter
  );
};

const shipmentComplit = async (result = false) => {
  if (!result) return false;

  shipmentsTableRef.value.updateClearPagination();
  state.status = [statusShipment.done];
  emit('unmount-shipment-status', state.status);
  state.loader = false;
};

const clearAllFilters = async () => {
  state.selectedBuyer = null;
  state.rangeToTable = {
    start: null,
    end: null
  };
  state.status = [statusShipment.order, statusShipment.overbue];
  state.warehouseReadinessDateFilter = WarehouseReadinessDateFilterEnum.all;
  emit('unmount-buyer-id', null);
  emit('unmount-range', state.rangeToTable);
  emit('unmount-shipment-status', state.status);
  emit(
    'unmount-warehouse-readiness-date-filter',
    state.warehouseReadinessDateFilter
  );
  emit('unmount-search', '');
};

const unmountTableShipments = sh => {
  state.selectShipments = sh;
  emit('unmount-select-shipment', sh);
};

const handleSearchUpdate = (value: string): void => {
  emit('unmount-search', value);
};

const deletePosition = (id: number): void => {
  shipmentsTableRef.value.deletePosition(id);
};

onMounted(async () => {
  if (!props.buyerId) return;

  try {
    // Для корректного отображения выбранного покупателя восстанавливаем объект
    // по id из query-параметров.
    state.selectedBuyer = await fetchOneCompany(props.buyerId);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
});

defineExpose({
  shipmentComplit,
  deletePosition
});
</script>

<style scoped>
.shipments_filter {
  display: flex;
  height: 44px;
  gap: 10px;
}

.shipments_filter__warehouse-readiness {
  --width: max-content;
  --filter-padding: 11px 10px;
  flex-shrink: 0;
}

.shipments_block {
  margin-top: 15px;
}

:deep(.date-picker-yui-kit__header .small) {
  padding: 0;
  min-height: 24px;
}

.shipments-table-block__table-wrapper {
  padding: 15px;
  padding-bottom: 4px;
  background-color: var(--surface-overlay);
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
