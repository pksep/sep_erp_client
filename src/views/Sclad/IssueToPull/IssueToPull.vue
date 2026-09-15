<template>
  <BasePage
    id="issue-to-pull"
    data-testid="IssueToPull"
    data-tour-id="IssueToPull-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Склад: Задачи на отгрузку </template>
    <ShipmentsTableBlock
      ref="shipmentsTableBlockRef"
      data-testid="IssueToPull-ShipmentsTableBlock-ShippingTasks"
      :buyer-id="state.buyerId"
      :is-sclad="true"
      :is-show-kit-remnants="true"
      :is-show-plus="true"
      :range="state.range"
      :search-string="state.q"
      :shipment-status="state.status"
      :warehouse-readiness-date-filter="state.warehouseReadinessDateFilter"
      @unmount-buyer-id="unmountBuyerId"
      @unmount-range="unmountRange"
      @unmount-search="unmountSearch"
      @unmount-select-shipment="unmountSelectShipment"
      @unmount-shipment-status="unmountShipmentStatus"
      @unmount-warehouse-readiness-date-filter="
        unmountWarehouseReadinessDateFilter
      "
    />
    <div
      id="action-buttons"
      class="action-btns"
      data-testid="IssueToPull-ActionsButtons"
    >
      <YButton
        data-testid="IssueToPull-Button-Ship-Complit"
        size="small"
        type="primary"
        :disabled="!state.selectShipments?.id"
        @click="openShComplit"
        data-tour-id="IssueToPull-Button-OtkrytOtgruzki-1"
      >
        Открыть отгрузки
      </YButton>
      <YButton
        v-if="state.hasAccess"
        data-testid="IssueToPull-Button-Ship"
        size="small"
        type="primary"
        :disabled="!state.selectShipments?.id"
        @click="openShipment"
        data-tour-id="IssueToPull-Button-Otgruzit-2"
      >
        Отгрузить
      </YButton>
      <YButton
        data-testid="IssueToPull-Button-Print"
        size="small"
        type="primary"
        @click="printPage"
        data-tour-id="IssueToPull-Button-Pechat-3"
      >
        <template v-slot:left-icon>
          <YIcon name="printer" :height="16" :width="16" />
        </template>
        Печать
      </YButton>
    </div>
    <Loader v-if="state.loader" data-testid="IssueToPull-Loader-Loading" />
    <ModalShComlit
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.selectShipments?.id}`"
      :open="state.showShipmentModal"
      :shipments-id="state.selectShipments?.id"
      @close="state.showShipmentModal = false"
    />
    <ModalShComplitList
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlitList${state.selectShipments?.id}`"
      :open="state.showShComplitModal"
      :shipment-id="state.selectShipments?.id"
      @close="state.showShComplitModal = false"
    />
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { issueToPullTour } from './issue-to-pull.tour';import { computed, reactive, ref } from 'vue';import { useAuthStore } from '@/stores/auth';import ModalShComplitList from '@/components/Sclad/ModalShComplitList.vue';import BasePage from '@/components/BasePage/BasePage.vue';import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';import { ModelShipments, statusShipment } from '@pksep/zod-shared';import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';import print from 'print-js';import useFilters from '@/extensions/filters/use-filter';import { IRangeForDatePicker } from '@pksep/yui';import {  getWarehouseReadinessDateFilter,  getWarehouseReadinessDateFilterQuery,  WarehouseReadinessDateFilterEnum} from '@/utils/filters/warehouse-readiness-date-filter';const props = defineProps<{  q?: string;  rangeStart?: string | null;  rangeEnd?: string | null;  buyerId?: string;  status?: statusShipment | statusShipment[];  warehouseReadinessDateFilter?: string | string[];}>();const authStore = useAuthStore();const { setQueries } = useFilters();const initialStatus = props.status  ? Array.isArray(props.status)    ? props.status    : [props.status]  : [statusShipment.order, statusShipment.overbue];const state = reactive({  loader: false,  selectShipments: null,  isPrint: false,  showShipmentModal: false,  showShComplitModal: false,  q: props.q || '',  buyerId: props.buyerId ? Number(props.buyerId) : null,  range: {    start: props.rangeStart ? new Date(props.rangeStart) : null,    end: props.rangeEnd ? new Date(props.rangeEnd) : null  },  status: initialStatus,  warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(    props.warehouseReadinessDateFilter  ),  hasAccess: computed(() =>    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)  ),  shipmentComplit: computed(() => shipmentsTableBlockRef.value?.shipmentComplit)});const shipmentsTableBlockRef = ref(null);/** * Сохраняет текущий набор фильтров страницы в query-параметры. */const syncQueries = (): void => {  setQueries({    q: state.q || undefined,    buyerId: state.buyerId ? String(state.buyerId) : undefined,    rangeStart: state.range.start?.toISOString() || undefined,    rangeEnd: state.range.end?.toISOString() || undefined,    status: state.status.length ? state.status : undefined,    warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(      state.warehouseReadinessDateFilter    )  });};const unmountSelectShipment = (shipment: ModelShipments): void => {  state.selectShipments = shipment;};const unmountSearch = (value: string): void => {  state.q = value;  syncQueries();};const unmountBuyerId = (value: number | null): void => {  state.buyerId = value;  syncQueries();};const unmountRange = (value: IRangeForDatePicker): void => {  state.range = value;  syncQueries();};const unmountShipmentStatus = (value: statusShipment[]): void => {  state.status = value;  syncQueries();};/** * Сохраняет фильтр плановой готовности склада и синхронизирует URL. * @param value Выбранный вариант фильтра. */const unmountWarehouseReadinessDateFilter = (  value: WarehouseReadinessDateFilterEnum): void => {  // Значение передаётся обратно в блок таблицы через реактивный state.  state.warehouseReadinessDateFilter = value;  syncQueries();};const printPage = () => {  print({    printable: 'issue-to-pull',    type: 'html',    targetStyles: ['*'],    documentTitle: 'Склад: Задачи на отгрузку',    font_size: '10pt',    maxWidth: '100%',    ignoreElements: ['action-buttons'],    style: `      @media print {        * {          overflow: visible !important;          height: auto !important;        }        body {          zoom: 0.74;        }          .static {            position: static !important;          }      }    `  });};const openShComplit = () => {  state.showShComplitModal = true;};const openShipment = () => {  state.showShipmentModal = true;};const { startThisTour } = useTour('issue-to-pull-tour', issueToPullTour);
</script>
<style scoped>
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}
.action-btns {
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 60px;
  background-color: var(--surface-overlay);
  padding: 10px;
  box-shadow: 0 0 22px 0 #00000008;
  border-radius: 10px;
  position: fixed;
  width: calc(100% - 265px);
  bottom: 15px;
}
:deep(.action-btns__btn svg) {
  display: flex;
}
</style>
<template>
  <BasePage id="issue-to-pull" data-testid="IssueToPull">
    <template #title> Склад: Задачи на отгрузку </template>
    <div class="issue-to-pull__export-layout">
      <ShipmentsTableBlock
        ref="shipmentsTableBlockRef"
        data-testid="IssueToPull-ShipmentsTableBlock-ShippingTasks"
        :buyer-id="state.buyerId"
        :is-sclad="true"
        :is-show-kit-remnants="true"
        :is-show-plus="true"
        :range="state.range"
        :search-string="state.q"
        :selected-columns="selectedExcelColumns"
        :shipment-status="state.status"
        :warehouse-readiness-date-filter="state.warehouseReadinessDateFilter"
        @unmount-buyer-id="unmountBuyerId"
        @unmount-range="unmountRange"
        @unmount-search="unmountSearch"
        @unmount-select-shipment="unmountSelectShipment"
        @unmount-shipment-status="unmountShipmentStatus"
        @unmount-warehouse-readiness-date-filter="
          unmountWarehouseReadinessDateFilter
        "
      />
      <div
        id="action-buttons"
        class="action-btns"
        data-testid="IssueToPull-ActionsButtons"
      >
        <YButton
          data-testid="IssueToPull-Button-Ship-Complit"
          size="small"
          type="primary"
          :disabled="!state.selectShipments?.id"
          @click="openShComplit"
        >
          Открыть отгрузки
        </YButton>
        <YButton
          v-permission-disabled="WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create"
          data-testid="IssueToPull-Button-Ship"
          size="small"
          type="primary"
          :disabled="!state.selectShipments?.id"
          @click="openShipment"
        >
          Отгрузить
        </YButton>
        <TableExcelExportControl
          data-testid="IssueToPull-ExcelExport"
          side-panel-target=".shipments-table-block__table-wrapper"
          side-panel
          :column-definitions="WarehouseShipmentExcelExportColumnDefinitions"
          :create-request="createExcelExportRequest"
          :disabled="shipmentsTableBlockRef?.isExcelExportDisabled ?? true"
          @selection-change="selectedExcelColumns = $event"
        />
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="IssueToPull-Loader-Loading" />
    <ModalShComlit
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.selectShipments?.id}`"
      :open="state.showShipmentModal"
      :shipments-id="state.selectShipments?.id"
      @close="state.showShipmentModal = false"
    />
    <ModalShComplitList
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlitList${state.selectShipments?.id}`"
      :open="state.showShComplitModal"
      :shipment-id="state.selectShipments?.id"
      @close="state.showShComplitModal = false"
    />
  </BasePage>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';import ModalShComplitList from '@/components/Sclad/ModalShComplitList.vue';import BasePage from '@/components/BasePage/BasePage.vue';import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';import {  ModelShipments,  statusShipment,  WarehouseShipmentExcelExportColumnDefinitions,  type CreateWarehouseShipmentExcelExport} from '@pksep/zod-shared';import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';import useFilters from '@/extensions/filters/use-filter';import { IRangeForDatePicker } from '@pksep/yui';import {  getWarehouseReadinessDateFilter,  getWarehouseReadinessDateFilterQuery,  WarehouseReadinessDateFilterEnum} from '@/utils/filters/warehouse-readiness-date-filter';import { WAREHOUSE_SHIPPING_TASKS_PERMISSIONS } from '@/utils/permissions/permission-policies';const selectedExcelColumns = ref<Set<string>>(new Set());const props = defineProps<{  q?: string;  rangeStart?: string | null;  rangeEnd?: string | null;  buyerId?: string;  status?: statusShipment | statusShipment[];  warehouseReadinessDateFilter?: string | string[];}>();const { setQueries } = useFilters();const initialStatus = props.status  ? Array.isArray(props.status)    ? props.status    : [props.status]  : [statusShipment.order, statusShipment.overbue];const state = reactive({  loader: false,  selectShipments: null,  showShipmentModal: false,  showShComplitModal: false,  q: props.q || '',  buyerId: props.buyerId ? Number(props.buyerId) : null,  range: {    start: props.rangeStart ? new Date(props.rangeStart) : null,    end: props.rangeEnd ? new Date(props.rangeEnd) : null  },  status: initialStatus,  warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(    props.warehouseReadinessDateFilter  ),  shipmentComplit: computed(() => shipmentsTableBlockRef.value?.shipmentComplit)});const shipmentsTableBlockRef = ref(null);/** * Сохраняет текущий набор фильтров страницы в query-параметры. */const syncQueries = (): void => {  setQueries({    q: state.q || undefined,    buyerId: state.buyerId ? String(state.buyerId) : undefined,    rangeStart: state.range.start?.toISOString() || undefined,    rangeEnd: state.range.end?.toISOString() || undefined,    status: state.status.length ? state.status : undefined,    warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(      state.warehouseReadinessDateFilter    )  });};const unmountSelectShipment = (shipment: ModelShipments): void => {  state.selectShipments = shipment;};const unmountSearch = (value: string): void => {  state.q = value;  syncQueries();};const unmountBuyerId = (value: number | null): void => {  state.buyerId = value;  syncQueries();};const unmountRange = (value: IRangeForDatePicker): void => {  state.range = value;  syncQueries();};const unmountShipmentStatus = (value: statusShipment[]): void => {  state.status = value;  syncQueries();};/** * Сохраняет фильтр плановой готовности склада и синхронизирует URL. * @param value Выбранный вариант фильтра. */const unmountWarehouseReadinessDateFilter = (  value: WarehouseReadinessDateFilterEnum): void => {  // Значение передаётся обратно в блок таблицы через реактивный state.  state.warehouseReadinessDateFilter = value;  syncQueries();};/** Берёт фильтры вместе с сортировкой непосредственно у основной таблицы. */const createExcelExportRequest = (  columns: string[]): CreateWarehouseShipmentExcelExport => {  // Кнопка недоступна до подключения таблицы, поэтому устаревшие параметры не используются.  return shipmentsTableBlockRef.value.createExcelExportRequest(    columns as CreateWarehouseShipmentExcelExport['columns']  );};const openShComplit = () => {  state.showShComplitModal = true;};const openShipment = () => {  state.showShipmentModal = true;};
</script>
<style scoped>
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}
.action-btns {
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 40px;
  min-width: 0;
}
:deep(.action-btns__btn svg) {
  display: flex;
} /* Панель занимает высоту таблицы и действий, не меняя верхние фильтры. */
.issue-to-pull__export-layout {
  position: relative;
  min-width: 0;
  display: grid;
  gap: 10px;
}
.issue-to-pull__export-layout > :deep(section) {
  min-width: 0;
}
:global(
    .issue-to-pull__export-layout:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.shipments_block, .action-btns)
  ) {
  margin-right: 322px;
  min-width: 0;
  width: auto;
}
</style>
