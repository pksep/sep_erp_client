import { WorkingType } from '@/stores/enums/production-task';
import { OrderTypeEnum } from '../../ProductionTask/enums/enum';

export interface IFilterObject {
  productionWorkType: WorkingType;
  typeOperationId: number | null;
  employeId: number;
  searchStr: string;
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
  byOrder: {
    customer: OrderTypeEnum | null;
    orderId: number | null;
  };
  onlyDeficit?: boolean;
}

export interface IStateBoardFilter {
  operationModalKey: string | null;
  keyModalUser: string | null;

  filterObject: IFilterObject;

  shipmentsModalKey: null;
  shipmentsInclude: string[];
  shipmentsCustomer: string[];
}
