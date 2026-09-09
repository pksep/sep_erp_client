import type { ProductionPlanSortField } from '@pksep/zod-shared';

export type TWarehouseReadinessSortField = Extract<
  ProductionPlanSortField,
  ProductionPlanSortField.warehouseReadinessDate
>;

export type TOrderedCalculatedCreatedAndNeedTimeSortField = Exclude<
  ProductionPlanSortField,
  ProductionPlanSortField.warehouseReadinessDate
>;

export type TCalculatedCreatedAndNeedTimeSortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.calculatedCreateTime
  | ProductionPlanSortField.orderedByProduction
>;

export type TCalculatedCreatedAndNeedTimeProductionDelaySortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.calculatedCreateTime
  | ProductionPlanSortField.productionDelay
  | ProductionPlanSortField.startTimeDelay
  | ProductionPlanSortField.calculatedStartTimeDelay
  | ProductionPlanSortField.orderedByProduction
>;

export type TCalculatedNeedTimeWarehouseReadinessDelaySortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.warehouseReadinessDate
  | ProductionPlanSortField.calculateNeedsTime
  | ProductionPlanSortField.productionDelay
  | ProductionPlanSortField.startTimeDelay
  | ProductionPlanSortField.calculatedStartTimeDelay
>;
