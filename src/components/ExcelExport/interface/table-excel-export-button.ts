import type { CreateExcelExportDtoZodType } from '@pksep/zod-shared';

export interface TableExcelExportButtonProps {
  createRequest: () => CreateExcelExportDtoZodType;
  disabled?: boolean;
  disabledReason?: string;
}
