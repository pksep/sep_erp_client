import type { ProductionPlanSortField } from '@pksep/zod-shared';

export type TWarehouseReadinessSortField = Extract<
  ProductionPlanSortField,
  ProductionPlanSortField.warehouseReadinessDate
>;

export type TOrderedWarehouseReadinessCalculatedSortField = Exclude<
  ProductionPlanSortField,
  ProductionPlanSortField.calculateNeedsTime
>;

export type TOrderedCalculatedCreatedAndNeedTimeSortField = Exclude<
  ProductionPlanSortField,
  ProductionPlanSortField.warehouseReadinessDate
>;
