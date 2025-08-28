import { SortReadinesEnum } from '@sep-erp-server/zod-shared';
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
  onlyDeficit?: boolean;
  searchStr: string;
  range: { start: string; end: string } | null;
  typeOperationIds: number[];
}

export interface IProdTaskState {
  filterObject: IFilterObjectProdTask;
  operations: any[];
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
