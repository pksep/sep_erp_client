import { WorkingType } from '@/stores/production-task';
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
  productionOperationType: WorkingType;
}

export interface IProdTaskState {
  filterObject: IFilterObjectProdTask;
  shipmentsModalKey: string | null;
}
