export interface IFilterObject {
  productionWorkType: WorkerType;
  typeOperationId: number | null;
  searchStr: string;
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
  byOrder: {
    customer: string | null;
    orderId: number | null;
  };
  onlyDeficit: boolean;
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
