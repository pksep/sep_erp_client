import type {
  ProductionPlanSortField,
  ProductionTaskResourceSortField
} from '@pksep/zod-shared';

import type { ITableSortThItemWithNumber } from '@/UI/interfaces/interfaces';

export type ExecutiveSortField =
  | ProductionPlanSortField.productionDelay
  | ProductionPlanSortField.calculatedStartTimeDelay
  | typeof ProductionTaskResourceSortField.startTime
  | typeof ProductionTaskResourceSortField.entityCalculatedCreateTime;

export type ExecutiveSortColumns = Record<
  ExecutiveSortField,
  ITableSortThItemWithNumber<ExecutiveSortField>
>;

export interface ExecutiveSorting {
  sortThColumns: ExecutiveSortColumns;
  startManualSort: (field: ExecutiveSortField) => void;
}
