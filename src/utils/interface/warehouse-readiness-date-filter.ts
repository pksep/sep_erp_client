import type { WarehouseReadinessDateFilterEnum } from '@/utils/filters/warehouse-readiness-date-filter';

/**
 * Заменяет фильтр складской даты из опубликованного DTO его клиентским эквивалентом.
 * Это сохраняет совместимость и со старыми DTO без поля, и с новыми DTO с другим enum-типом.
 */
export type TWithWarehouseReadinessDateFilter<T> = Omit<
  T,
  'warehouseReadinessDateFilter'
> & {
  warehouseReadinessDateFilter?: WarehouseReadinessDateFilterEnum;
};
