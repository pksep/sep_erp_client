import { SortReadinesEnum, StockOrderType } from '@sep-erp-server/zod-shared';
import { OrderTypeEnum } from '../../enums/enum';
import { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IRangeForDatePicker } from 'sep-yui';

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
  range: IRangeForDatePicker | null;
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

export interface ICreateProductionTask extends IDataTestidProp {
  productionOperationType?: StockOrderType;
  productionTaskId?: number;
  excludeIds?: number[];
}

export interface IModalProductionTaskProps extends IYModal {
  productionOperationType?: StockOrderType;
}

export interface IModalPTSortProps extends ICreateProductionTask, IYModal {}
