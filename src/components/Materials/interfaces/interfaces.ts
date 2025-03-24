import { MaterialCharacterTypeEnum } from '@/components/Materials/enums/enums';
import { InstansMaterial } from '@sep-erp-server/zod-shared';

export interface IMaterialTableListProps {
  defaultInstans?: InstansMaterial;
  noFilter?: boolean;
}

export type TTypeMaterial = 'TYPE' | 'SUBTYPE';
export type TCharacter =
  | 'areaCrossSectional'
  | 'height'
  | 'length'
  | 'outsideDiameter'
  | 'thickness'
  | 'wallThickness'
  | 'width';

export interface ICharacteristics {
  edizmId: number;
  znach: null | MaterialCharacterTypeEnum;
  shortName: 'string';
}

export type TItemCharacteristics = Record<TCharacter, ICharacteristics>;

export interface ITypeMaterial {
  name: string;
  id: number;
  ban: boolean;
  characteristics: TItemCharacteristics | null;
}

export interface ISubtypeMaterial {
  name: string;
  id: number;
  ban: boolean;
  instance_type: number;
  density: number;
  typeMaterials: ITypeMaterial[];
}
export interface IModalTypeProps {
  typeMaterial: ITypeMaterial | null;
  instance: number;
}

export interface IModalTypeEmit {
  (e: 'unmount-close'): void;
  (
    e: 'unmount',
    data: {
      name: string;
      density: number;
      characteristics: Partial<TItemCharacteristics>;
      typeMaterial: ITypeMaterial;
    }
  );
}

export interface IModalSubtypeProps {
  subtypeMaterial: ISubtypeMaterial | null;
  typeMaterial: ITypeMaterial | null;
  instance: number;
}

export interface IModalSubtypeEmit {
  (e: 'unmount-close'): void;
  (
    e: 'unmount',
    data: {
      name: string;
      density: number;
      typeMaterial: ISubtypeMaterial;
    }
  );
}
export interface IMaterialCharacter {
  id: number;
  isActive: boolean;
  name: string;
  measure: string;
  type: MaterialCharacterTypeEnum;
}

export interface IModalAddEditMatProps {
  typeObject?: TTypeMaterial;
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
