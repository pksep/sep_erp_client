import { SortReadinesEnum, StockOrderType } from '@sep-erp-server/zod-shared';
import { OrderTypeEnum } from '../../enums/enum';

export interface IFilterObjectProdTask {
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
  sortReadiness: SortReadinesEnum;
  byOrder: {
    customer: OrderTypeEnum;
    orderId: number | null | number[];
  };
  childrenByProductionTaskIds: number[] | null;
  onlyDeficit: boolean;
  searchStr: string;
  range: { start: string; end: string } | null;
  typeOperationIds: number[];
}

export interface IProdTaskState {
  productionOperationType: StockOrderType;
  filterObject: IFilterObjectProdTask;
  shipmentsModalKey: string | null;
  productionTaskModalKey: string | null;
  keyDataPickter: number;
  getTypeOperations: any;
  operationFilterOptions: any[];
}

export interface IDescriptionFilters {
  byOrder: {
    customer: OrderTypeEnum;
    orderId: number | null | number[];
  };
  onlyDeficit: boolean;
  childrenByProductionTaskIds: number[] | null;
  byParents: {
    cbedIds: number[];
    productIds: number[];
  };
  typeOperationIds: number[];
}
