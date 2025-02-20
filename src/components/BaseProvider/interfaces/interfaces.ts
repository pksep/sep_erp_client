import { ModelProviders } from '@sep-erp-server/zod-shared';

export interface IModalAddContactProps {
  parametrs: any;
}

export interface IModalProviderProps {
  allProvider: any[];
  getProvider?: boolean;
}

export interface ITableMaterialFilterProps {
  providerId: number;
  width?: number;
}

export interface ITableMaterilaProps {
  width?: number;
}

export interface ITableProviderProps {
  attention?: boolean;
  hide_filter_responsibil?: boolean;
  materialProviders?: any[];
  selectedProviders?: ModelProviders[];
}

export interface IGeneralTableProviderProps {
  allProvider: any[];
}

export interface IAttachProviderComponent {
  editable?: boolean;
}
