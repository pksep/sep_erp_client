import {
  ModelStockOrder,
  ModelStockOrderItem
} from '@sep-erp-server/zod-shared';

export interface IStockOrderWithItems extends ModelStockOrder {
  items: ModelStockOrderItem[];
}
