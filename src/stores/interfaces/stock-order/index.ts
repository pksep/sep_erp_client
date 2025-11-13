import {
  ModelCbed,
  ModelDetal,
  ModelProduct,
  ModelStockOrder,
  ModelStockOrderItem
} from '@pksep/zod-shared';

export interface IModelStockOrderItem extends ModelStockOrderItem {
  detal?: ModelDetal;
  product?: ModelProduct;
  cbed?: ModelCbed;
}

export interface IStockOrderWithItems extends ModelStockOrder {
  items: IModelStockOrderItem[];
}
