import type { ProductionPlanSortField } from '@pksep/zod-shared';

export type TWarehouseReadinessSortField = Extract<
  ProductionPlanSortField,
  ProductionPlanSortField.warehouseReadinessDate
>;
