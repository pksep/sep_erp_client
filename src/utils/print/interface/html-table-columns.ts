import type { ExcelExportColumnDefinition } from '@pksep/zod-shared';

export interface PrintGridCell {
  element: HTMLTableCellElement;
  start: number;
  end: number;
  row: number;
}

export type HtmlPrintColumns = Record<string, ExcelExportColumnDefinition>;
