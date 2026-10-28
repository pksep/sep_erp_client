import useStockOrder from '@/api/stock-order';
import { useTableRows } from './use-table-rows';
import type { ModelStockOrder } from '@pksep/zod-shared';
import type { IStockOrderTable } from './interface/stock-order-table';

/** Изолирует складские заказы поставщиков или в пути от общего фильтра заказов. */
export function useStockOrderTable(): IStockOrderTable {
  const table = useTableRows<ModelStockOrder>();
  const api = useStockOrder();

  /** Накапливает страницы поставщиков в текущей выборке. */
  const fetchAllStockOrdersWithPagination: IStockOrderTable['fetchAllStockOrdersWithPagination'] =
    async data => {
      const result = await api.fetchStockOrdersPaginationBatch(data);
      if (!result) return null;

      // Сохраняем порядок строк и правило завершения пустой страницы.
      table.rows.value = table.rows.value.concat(result.rows);
      table.count.value = result.rows.length ? result.count : 0;

      return result;
    };

  /** Накапливает страницы заказов в пути в текущей выборке. */
  const fetchAllStockOrdersToWayPagination: IStockOrderTable['fetchAllStockOrdersToWayPagination'] =
    async data => {
      const result = await api.fetchStockOrdersWayPagination(data);
      if (!result) return null;

      // Общий список, связывающий фильтр и дефициты, не меняется.
      table.rows.value = table.rows.value.concat(result.rows);
      table.count.value = result.rows.length ? result.count : 0;

      return result;
    };

  return {
    ...table,
    fetchAllStockOrdersWithPagination,
    fetchAllStockOrdersToWayPagination
  };
}
