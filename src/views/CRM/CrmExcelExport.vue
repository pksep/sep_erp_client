<template>
  <TableExcelExportControl
    :selection-key="`views/CRM/CrmExcelExport:excel:${props.kind}`"
    side-panel
    side-panel-container=".crm-records__content"
    side-panel-target=".crm-records__table-wrapper, .crm-records__kanban"
    :column-definitions="columnDefinitions"
    :create-request="createRequest"
    :disabled="disabled || !filters"
    disabled-reason="Дождитесь загрузки записей и проверьте фильтры"
    data-testid="CrmExcelExport"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  CreateCrmDealsExcelExportSchema,
  CreateCrmLeadsExcelExportSchema,
  CrmDealsExcelColumnDefinitions,
  CrmLeadsExcelColumnDefinitions,
  ExcelExportReportType,
  type CreateCrmExcelExport
} from '@pksep/zod-shared';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import type { CrmExcelProps } from './interface/crm-host';

const props = defineProps<CrmExcelProps>();

const columnDefinitions = computed(() =>
  props.kind === 'deal'
    ? CrmDealsExcelColumnDefinitions
    : CrmLeadsExcelColumnDefinitions
);

/** Общий экспорт получает всю выборку, а не только уже загруженную страницу. */
function createRequest(columns: string[]): CreateCrmExcelExport {
  const filters = Object.fromEntries(
    Object.entries(props.filters || {}).filter(
      ([key, value]) => key !== 'page' && key !== 'limit' && value !== undefined
    )
  );
  const schema =
    props.kind === 'deal'
      ? CreateCrmDealsExcelExportSchema
      : CreateCrmLeadsExcelExportSchema;

  return schema.parse({
    reportType:
      props.kind === 'deal'
        ? ExcelExportReportType.crmDeals
        : ExcelExportReportType.crmLeads,
    columns,
    filters
  });
}
</script>
