import { WorkingType } from '@/stores/production-task';

export interface IFilterObject {
  productionWorkType: WorkingType;
  typeOperationId: number | null;
  searchStr: string;
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
  byOrder: {
    customer: 'buyer' | 'sclad' | null;
    orderId: number | null;
  };
  onlyDeficit: boolean;
  employeId?: null;
  shipmentsInclude?: [];
  shipmentsModalKey: string | null;
  shipmentsCustomer: string[];
}

export interface IStateBoardFilter {
  operationModalKey: string | null;
  keyModalUser: string | null;

  filterObject: IFilterObject;

  shipmentsModalKey: null;
  shipmentsInclude: string[];
  shipmentsCustomer: string[];
}
