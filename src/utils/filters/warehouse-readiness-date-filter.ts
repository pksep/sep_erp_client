/** Варианты фильтра по дате плановой готовности склада. */
export enum WarehouseReadinessDateFilterEnum {
  all = 'all',
  requiredDateMismatch = 'requiredDateMismatch'
}

/**
 * Преобразует состояние Chip в контракт фильтра для API и query-параметра.
 * @param isActive Признак выбранного фильтра несоответствия требуемой дате.
 */
export const getWarehouseReadinessDateFilterByActiveState = (
  isActive: boolean
): WarehouseReadinessDateFilterEnum => {
  // Выключенный Chip сохраняет прежнее значение по умолчанию «Все».
  return isActive
    ? WarehouseReadinessDateFilterEnum.requiredDateMismatch
    : WarehouseReadinessDateFilterEnum.all;
};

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
