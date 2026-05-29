import { ModelStockOrder, ModelStockOrderItem } from '@pksep/zod-shared';

export interface IStockOrderWithItems extends ModelStockOrder {
  items: ModelStockOrderItem[];
}

export interface IScladMenuIndicatorsGroup {
  [itemKey: string]: boolean;
}

export interface IScladMenuIndicatorsResponse {
  [groupKey: string]: IScladMenuIndicatorsGroup;
}

export interface IScladFlagsResponse {
  productDeficit: boolean;
  materialDeficit: boolean;
  detalDeficit: boolean;
  cbedDeficit: boolean;
  assembleSclad: boolean;
  shipments: boolean;
  metaloworking: boolean;
  deliveries: boolean;
}
