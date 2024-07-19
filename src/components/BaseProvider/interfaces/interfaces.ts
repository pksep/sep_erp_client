export interface IModalAddContact {
  parametrs: any;
}

export interface IModalProvider {
  allProvider: any[];
  getProvider: boolean;
}

export interface ITableMaterialFilter {
  providerId: number;
  width: number;
}

export interface ITableMaterila {
  providerId: number;
  width: number;
}

export interface ITableProvider {
  attention: boolean;
  hide_filter_responsibil: boolean;
  materialProviders: any[];
}
