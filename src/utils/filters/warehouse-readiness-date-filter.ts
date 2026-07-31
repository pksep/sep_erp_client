import type { OptionsObject } from '@pksep/yui';

/** Варианты фильтра по дате плановой готовности склада. */
export enum WarehouseReadinessDateFilterEnum {
  all = 'all',
  beforeCurrentDate = 'beforeCurrentDate',
  afterCurrentDate = 'afterCurrentDate',
  noDate = 'noDate'
}

/** Готовые варианты для существующего компонента YBaseFilter. */
export const warehouseReadinessDateFilterOptions: OptionsObject[] = [
  {
    key: WarehouseReadinessDateFilterEnum.all,
    value: 'Все'
  },
  {
    key: WarehouseReadinessDateFilterEnum.beforeCurrentDate,
    value: 'Дата раньше текущей'
  },
  {
    key: WarehouseReadinessDateFilterEnum.afterCurrentDate,
    value: 'Дата позже текущей'
  },
  {
    key: WarehouseReadinessDateFilterEnum.noDate,
    value: 'Нет проставленной даты'
  }
];

/**
 * Нормализует значение route-query и отбрасывает неизвестные варианты.
 * @param value Значение из route-query или props.
 */
export const getWarehouseReadinessDateFilter = (
  value: unknown
): WarehouseReadinessDateFilterEnum => {
  // Vue Router может передать массив; фильтр использует только одно значение.
  const normalizedValue = Array.isArray(value) ? value[0] : value;

  return Object.values(WarehouseReadinessDateFilterEnum).includes(
    normalizedValue as WarehouseReadinessDateFilterEnum
  )
    ? (normalizedValue as WarehouseReadinessDateFilterEnum)
    : WarehouseReadinessDateFilterEnum.all;
};

/**
 * Возвращает query-значение фильтра; значение «Все» не засоряет URL.
 * @param value Текущее значение фильтра.
 */
export const getWarehouseReadinessDateFilterQuery = (
  value: WarehouseReadinessDateFilterEnum
): WarehouseReadinessDateFilterEnum | undefined => {
  // Отсутствующий query-параметр на сервере и клиенте означает «Все».
  return value === WarehouseReadinessDateFilterEnum.all ? undefined : value;
};
