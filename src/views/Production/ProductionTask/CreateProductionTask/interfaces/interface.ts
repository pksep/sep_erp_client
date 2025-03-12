import { StockOrderType } from '@sep-erp-server/zod-shared';
import { OrderTypeEnum } from '../../enums/enum';

export interface IFilterObjectProdTask {
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
  byOrder: {
    customer: OrderTypeEnum;
    orderId: number | null | number[];
  };
  onlyDeficit: boolean;
  searchStr: string;
  range: { start: string; end: string } | null;
  productionOperationType: StockOrderType;
}

export interface IProdTaskState {
  filterObject: IFilterObjectProdTask;
  shipmentsModalKey: string | null;
  keyDataPickter: number;
}

export interface IDescriptionFilters {
  byOrder: {
    customer: OrderTypeEnum;
    orderId: number | null | number[];
  };
  onlyDeficit: boolean;
  byParents: {
    cbedIds: number[];
    productIds: number[];
  };
}
