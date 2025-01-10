import { InstansMaterial } from '@sep-erp-server/zod-shared';

export interface IMaterialTableListProps {
  defaultInstans?: InstansMaterial;
  noFilter?: boolean;
}

export interface IModalAddEditMatProps {
  typeObject?: 'TYPE' | 'SUBTYPE';
  typeMaterial: any;
  instance?: number;
}

export interface IModalBaseMaterialProps {
  getOneMaterial?: boolean;
  matLightList?: boolean;
  instanMaterial?: InstansMaterial;
  listMaterial?: any[];
}

export interface IModalMaterialInformationProps {
  id: number;
}

export interface ITableMaterialProps {
  items?: any[];
  type?: string;
  title?: string;
  width?: string;
  attention?: boolean;
  hide_filter_responsibil?: boolean;
  count?: number;
  instans?: InstansMaterial;
  subtypeMaterialId?: number | null;
  typeMaterialId?: number | null;
  materialId?: number | null;
}

export interface ITableNodeProps {
  izd?: any;
  border_show?: boolean;
  css?: string;
  no_show_izd?: string;
  no_show_cb?: string;
  no_show_det?: string;
  title?: string;
  type_izd?: string;
}
