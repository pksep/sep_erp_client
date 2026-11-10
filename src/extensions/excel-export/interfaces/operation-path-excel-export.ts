import type { ComputedRef, Ref } from 'vue';

export interface OperationPathExcelExport {
  exportDisabledReason: ComputedRef<string>;
  exportOperationPathToExcel: () => Promise<boolean>;
  isExporting: Ref<boolean>;
}
