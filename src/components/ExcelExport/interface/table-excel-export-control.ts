import type {
  CreateExcelExportDtoZodType,
  ExcelExportColumnDefinition
} from '@pksep/zod-shared';

export interface TableExcelExportControlProps {
  columnDefinitions: Readonly<Record<string, ExcelExportColumnDefinition>>;
  createRequest: (columns: string[]) => CreateExcelExportDtoZodType;
  dataTestid?: string;
  disabled?: boolean;
  disabledReason?: string;
  sidePanel?: boolean;
  /** Верх панели; селектор может включать несколько расположенных выше фильтров. */
  sidePanelTarget?: string;
  /** Верх таблицы для узких сводок, где панель не помещается рядом с фильтрами. */
  sidePanelFallbackTarget?: string;
}
