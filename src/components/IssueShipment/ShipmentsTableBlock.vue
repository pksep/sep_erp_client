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
      <Chip
        v-if="props.isSclad"
        class="shipments_filter__warehouse-readiness"
        data-tour-id="IssueShipment-Filters-WarehouseReadinessDate"
        name="warehouseReadinessDateFilter"
        :data-testid="`${props.dataTestid}-WarehouseReadinessDateFilter`"
        :model-value="
          state.warehouseReadinessDateFilter ===
          WarehouseReadinessDateFilterEnum.requiredDateMismatch
        "
        :value="true"
        @update:model-value="unmountWarehouseReadinessDateFilter"
      >
        Несоответствие требуемой дате
      </Chip>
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
          ref="issueTableRef"
          class="shipments-table-block__table"
          :buyer-id="state.selectedBuyer?.id ?? props.buyerId ?? 0"
          :data-testid="`${props.dataTestid}-ShipmentsTable`"
          :is-sclad="props.isSclad"
          :is-show-kit-remnants="props.isShowKitRemnants"
          :is-show-plus="props.isShowPlus"
          :range="state.rangeToTable"
          :search-string="props.searchString"
          :selected-columns="props.selectedColumns"
          :shipment-status="state.status"
          @unmount="unmountTableShipments"
          @unmount-search="handleSearchUpdate"
        />

        <ShipmentsIssuePullTable
          v-else
          ref="pullTableRef"
          class="shipments-table-block__table"
          :buyer-id="state.selectedBuyer?.id ?? props.buyerId ?? 0"
          :data-testid="`${props.dataTestid}-ShipmentsTable`"
          :is-sclad="props.isSclad"
          :is-show-kit-remnants="props.isShowKitRemnants"
          :is-show-plus="props.isShowPlus"
          :range="state.rangeToTable"
          :search-string="props.searchString"
          :selected-columns="props.selectedColumns"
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

    <Teleport v-if="printRows" to="body">
      <div ref="printTable" hidden>
        <component
          :is="props.isSclad ? ShipmentsIssuePullTable : ShipmentsIssueTable"
          for-print
          :is-sclad="props.isSclad"
          :is-show-kit-remnants="props.isShowKitRemnants"
          :shipment-sclad="props.isSclad"
          :shipments="printRows"
        />
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  IShipmentsTableBlockEmit,
  IShipmentsTableBlockProps
} from '@/components/IssueShipment/interfaces/interfaces';
import {
  ModelCompany,
  type ModelShipments,
  statusShipment,
  type CreateShipmentExcelExport,
  type CreateWarehouseShipmentExcelExport
} from '@pksep/zod-shared';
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
import { useTableWindowPrint } from '@/extensions/use-table-window-print';
import Chip from '@/UI/Chips/Chip.vue';
import {
  getWarehouseReadinessDateFilterByActiveState,
  WarehouseReadinessDateFilterEnum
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

const issueTableRef = ref<InstanceType<typeof ShipmentsIssueTable> | null>(
  null
);
const pullTableRef = ref<InstanceType<typeof ShipmentsIssuePullTable> | null>(
  null
);
const shipmentsTableRef = computed(
  () => issueTableRef.value ?? pullTableRef.value
);

const { printRows, printTable, isPreparingPrint, preparePrint } =
  useTableWindowPrint<ModelShipments>(
    props.isSclad ? 'issue-to-pull' : 'issue-shipment',
    '#tableshipments table',
    () => shipmentsTableRef.value?.getPrintRows() ?? Promise.resolve(null),
    props.isSclad
  );

/** Собирает страницы заказов только после запроса печати. */
const prepareShipmentPrint = async (): Promise<HTMLElement | string | null> => {
  if (isPreparingPrint.value) return null;

  try {
    return await preparePrint();
  } catch (error) {
    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Не удалось подготовить заказы к печати.',
      'e'
    );
    return null;
  }
};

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
 * Переключает фильтр несоответствия требуемой складской дате.
 * @param isActive Новое состояние Chip.
 */
const unmountWarehouseReadinessDateFilter = (isActive: boolean): void => {
  // Преобразуем булево состояние Chip в значение, которое понимают API и URL.
  state.warehouseReadinessDateFilter =
    getWarehouseReadinessDateFilterByActiveState(isActive);
  emit(
    'unmount-warehouse-readiness-date-filter',
    state.warehouseReadinessDateFilter
  );
};

const shipmentComplit = async (result = false) => {
  if (!result) return false;

  void shipmentsTableRef.value?.updateClearPagination();
  state.status = [statusShipment.done];
  emit('unmount-shipment-status', state.status);
  state.loader = false;
};

/** Перезапрашивает строки, сохраняя текущие фильтры и сортировку таблицы. */
const refreshShipments = async (): Promise<void> => {
  // Используем штатную загрузку таблицы без переключения фильтра на «Отгружено».
  await shipmentsTableRef.value?.updateClearPagination();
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
  issueTableRef.value?.deletePosition(id);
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

/** Передаёт запрос складской таблицы без повторного описания её фильтров. */
const createExcelExportRequest = (
  columns: CreateWarehouseShipmentExcelExport['columns']
): CreateWarehouseShipmentExcelExport => {
  // Используется только складской страницей после монтирования дочерней таблицы.
  return pullTableRef.value!.createExcelExportRequest(columns);
};
const isExcelExportDisabled = computed(
  () => shipmentsTableRef.value?.isExcelExportDisabled ?? true
);

/** Передаёт запрос основной таблицы заказов с её собственными фильтрами. */
const createShipmentExcelExportRequest = (
  columns: string[]
): CreateShipmentExcelExport => {
  return issueTableRef.value!.createExcelExportRequest(columns);
};

defineExpose({
  prepareShipmentPrint,
  createShipmentExcelExportRequest,
  createExcelExportRequest,
  isExcelExportDisabled,
  refreshShipments,
  shipmentComplit,
  deletePosition
});
</script>

<style scoped>
.shipments_filter {
  display: flex;
  min-height: 44px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: start;
  gap: 10px;
}

.filter_select_component {
  height: 44px;
}

.shipments_filter__warehouse-readiness {
  align-self: center;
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

.shipments-table-block__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 15px 6px 15px 15px;
}

.shipments-table-block__table {
  height: calc(100vh - 304px);

  &:has(.is-sclad) {
    height: fit-content;
    max-height: calc(100vh - 319px);
  }
}
</style>
