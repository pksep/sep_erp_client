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

export type TCalculatedCreatedAndNeedTimeSortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.calculatedCreateTime
>;

export type TCalculatedNeedTimeWarehouseReadinessDelaySortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.warehouseReadinessDate
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.productionDelay
>;
