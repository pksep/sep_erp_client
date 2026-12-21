<template>
  <BasePage
    id="issue-shipment"
    data-testid="IssueShipment"
    data-tour-id="IssueShipment-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Задачи на отгрузку </template>
    <div class="issue-shipment__export-layout">
      <ShipmentsTableBlock
        ref="shipmentTableBlock"
        data-testid="IssueShipment-ShipmentsTableBlock-Main"
        data-tour-id="IssueShipment-ShipmentsTableBlock"
        is-show-kit-remnants
        :buyer-id="state.buyerId"
        :is-sclad="false"
        :is-show-plus="false"
        :range="state.range"
        :search-string="state.q"
        :selected-columns="selectedExcelColumns"
        :shipment-status="state.status"
        @unmount-buyer-id="unmountBuyerId"
        @unmount-range="unmountRange"
        @unmount-search="unmountSearch"
        @unmount-select-shipment="unmountSelectShipment"
        @unmount-shipment-status="unmountShipmentStatus"
      />

      <div class="action-btns" data-testid="IssueShipment-ActionsButtons">
        <YButton
          v-permission-disabled="{
            resource: 'shipping.tasks',
            action: 'create'
          }"
          class="action-btns__btn"
          data-testid="IssueShipment-ActionsButtons-AddOrder"
          data-tour-id="IssueShipment-Buttons-AddOrder"
          size="small"
          type="primary"
          @click="
            router.push({
              name: 'issueshipment-add-order',
              params: { edit: 'false', parent: 'null', id: 'null' }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon name="plus" :height="16" :width="16" />
          </template>
          Создать заказ
        </YButton>

        <YButton
          v-permission-disabled="{
            resource: 'shipping.tasks',
            action: 'update'
          }"
          data-testid="IssueShipment-ActionsButtons-EditOrder"
          data-tour-id="IssueShipment-Buttons-EditOrder"
          size="small"
          type="primary"
          :disabled="!state.selectShipments"
          @click="
            router.push({
              name: 'issueshipment-edit-order',
              params: {
                edit: 'true',
                parent: 'false',
                id: state.selectShipments.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon name="editing" :height="16" :width="16" />
          </template>
          Редактировать
        </YButton>

        <HtmlTablePrintControl
          button-size="small"
          data-testid="IssueShipment-ActionsButtons-Print"
          data-tour-id="IssueShipment-Buttons-Print"
          print-target="#issue-shipment"
          selection-key="views/IssueShipment/IssueShipment:print"
          side-panel-target=".shipments-table-block__table-wrapper"
          type="primary"
          :column-definitions="ShipmentExcelExportColumnDefinitions"
          :disabled="shipmentTableBlockRef?.isExcelExportDisabled ?? true"
          :print-action="printPage"
        />

        <TableExcelExportControl
          data-testid="IssueShipment-ExcelExport"
          data-tour-id="IssueShipment-Buttons-ExcelExport"
          selection-key="views/IssueShipment/IssueShipment:excel"
          side-panel-target=".shipments-table-block__table-wrapper"
          side-panel
          :column-definitions="ShipmentExcelExportColumnDefinitions"
          :create-request="createExcelExportRequest"
          :disabled="shipmentTableBlockRef?.isExcelExportDisabled ?? true"
          @selection-change="selectedExcelColumns = $event"
        />

        <YButton
          v-permission-disabled="{
            resource: 'shipping.tasks',
            action: 'archive'
          }"
          data-testid="IssueShipment-ActionsButtons-Archive"
          data-tour-id="IssueShipment-Buttons-Archive"
          size="small"
          type="primary"
          :disabled="!state.selectShipments"
          @click="state.banDialog = true"
        >
          <template v-slot:left-icon>
            <YIcon name="archive" :height="16" :width="16" />
          </template>
          Архив
        </YButton>
      </div>
    </div>
    <ModalPromptMini
      v-if="state.promtKeys"
      :key="state.promtKeys"
      :data-testid="`IssueShipment-ModalPromptMini-Archive${state.selectShipments.id}`"
      :text="'Перенести в архив?'"
      @unmount="unmount_promt"
    />

    <ModalConfirm
      :open="state.banDialog"
      @unmount-close="state.banDialog = false"
      @unmount-confirm="archive"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести в архив “{{
          state.selectShipments?.number_order
        }}”?
      </template>
    </ModalConfirm>

    <Loader
      v-if="state.loader"
      data-testid="IssueShipment-ActionsButtons-Loader"
    />
  </BasePage>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { computed, reactive, ref, useTemplateRef } from 'vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import { useShipmentStore } from '@/stores/shipments';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelShipments, statusShipment } from '@pksep/zod-shared';
import {
  ShipmentExcelExportColumnDefinitions,
  type CreateShipmentExcelExport
} from '@pksep/zod-shared';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import { useTour } from '@/extensions/use-tour';
import { issueShipmentTour } from './issue-shipment.tour';
import useFilters from '@/extensions/filters/use-filter';
import { IRangeForDatePicker } from '@pksep/yui';
import { isClientError } from '@pksep/reqi';
import useShipments from '@/api/shipments';

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  buyerId?: string;
  status?: statusShipment | statusShipment[];
}>();

const router = useRouter();
const shipmentsStore = useShipmentStore();
const { deleteShipments } = useShipments();
const { startThisTour } = useTour('issue-shipment-tour', issueShipmentTour);
const { setQueries } = useFilters();
const initialStatus = props.status
  ? Array.isArray(props.status)
    ? props.status
    : [props.status]
  : [statusShipment.order, statusShipment.overbue];

const state = reactive({
  selectShipments: null,
  tr: null,
  sort_buyer_key: 0,
  status_sort_key: 0,

  promtKeys: null,
  count_pagination: 0,
  new_request_for_table: 0,
  key_data_pickter: 0,
  range: {
    start: props.rangeStart ? new Date(props.rangeStart) : null,
    end: props.rangeEnd ? new Date(props.rangeEnd) : null
  },
  val_sort_status: 'Просрочено,Заказано',
  val_change_offset: 0,
  val_sort_buyer_id: 0,
  searchStr: null,
  q: props.q || '',
  buyerId: props.buyerId ? Number(props.buyerId) : null,
  status: initialStatus,

  loader: false,
  banDialog: false,
  getShipments: computed(() => shipmentsStore.getShipments)
});

const shipmentTableBlockRef = useTemplateRef('shipmentTableBlock');
const selectedExcelColumns = ref<Set<string>>(new Set());

/** Запрашивает экспорт именно текущей выборки таблицы заказов. */
const createExcelExportRequest = (
  columns: string[]
): CreateShipmentExcelExport => {
  return shipmentTableBlockRef.value.createShipmentExcelExportRequest(columns);
};

/**
 * Печатает прежнее представление задач на отгрузку.
 */
const printPage = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  const printable = await shipmentTableBlockRef.value?.prepareShipmentPrint();
  if (!printable) return;

  await printTableSafely({
    columnSelection,
    printable,
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Задачи на отгрузку',
    font_size: '10pt',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          max-width: 100% !important;
        }
        body {
          zoom: 0.8;
        }

        .static {
          position: static !important;
        }
      }
    `
  });
};

/**
 * Сохраняет текущие фильтры страницы в query-параметры.
 */
const syncQueries = (): void => {
  setQueries({
    q: state.q || undefined,
    buyerId: state.buyerId ? String(state.buyerId) : undefined,
    rangeStart: state.range.start?.toISOString() || undefined,
    rangeEnd: state.range.end?.toISOString() || undefined,
    status: state.status.length ? state.status : undefined
  });
};

const unmountSelectShipment = (shipment: ModelShipments): void => {
  state.selectShipments = shipment;
};

const unmountSearch = (value: string): void => {
  state.q = value;
  syncQueries();
};

const unmountBuyerId = (value: number | null): void => {
  state.buyerId = value;
  syncQueries();
};

const unmountRange = (value: IRangeForDatePicker): void => {
  state.range = value;
  syncQueries();
};

const unmountShipmentStatus = (value: statusShipment[]): void => {
  state.status = value;
  syncQueries();
};

const archive = async () => {
  if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');

  try {
    state.loader = true;

    await deleteShipments(state.selectShipments.id);
    shipmentTableBlockRef.value?.deletePosition(state.selectShipments.id);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
  } finally {
    state.loader = false;
  }
};

const unmount_promt = async result => {
  state.promtKeys = null;
  state.loader = true;
  if (result) await archive();
  state.loader = false;
};
</script>

<style scoped>
.issue-shipment__export-layout {
  position: relative;
  min-width: 0;
}

/* Верхние фильтры остаются на месте; справа резервируется высота таблицы и действий. */
:global(
    .issue-shipment__export-layout:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.shipments_block, .action-btns)
  ) {
  margin-right: 322px;
  min-width: 0;
  width: auto;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 40px;
}

:deep(.action-btns__btn svg) {
  display: flex;
}
</style>
