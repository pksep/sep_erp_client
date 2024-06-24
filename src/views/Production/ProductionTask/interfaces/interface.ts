export interface IFilterObjectProdTask {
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
  shipmentsModalKey: string | null;
  shipmentsCustomer: string[];
}

export interface IProdTaskState {
  filterObject: IFilterObjectProdTask;
  shipmentsModalKey: string | null;
  shipmentsCustomer: ['sclad', 'buyer'];
}
