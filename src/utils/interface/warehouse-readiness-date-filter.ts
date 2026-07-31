import type { WarehouseReadinessDateFilterEnum } from '@/utils/filters/warehouse-readiness-date-filter';

/** Добавляет API-запросу необязательный фильтр складской даты. */
export type TWithWarehouseReadinessDateFilter<T> = T & {
  warehouseReadinessDateFilter?: WarehouseReadinessDateFilterEnum;
};
