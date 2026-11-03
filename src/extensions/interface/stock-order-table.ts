import type { ITableRows } from './table-rows';
import type useStockOrder from '@/api/stock-order';
import type { ModelStockOrder } from '@pksep/zod-shared';

export interface IStockOrderTable extends ITableRows<ModelStockOrder> {
  fetchAllStockOrdersWithPagination: ReturnType<
    typeof useStockOrder
  >['fetchStockOrdersPaginationBatch'];
  fetchAllStockOrdersToWayPagination: ReturnType<
    typeof useStockOrder
  >['fetchStockOrdersWayPagination'];
}
