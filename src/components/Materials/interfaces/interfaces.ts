import { MaterialCharacterTypeEnum } from '@/components/Materials/enums/enums';
import {
  InstansMaterial,
  ModelMaterial,
  ModelTypeMaterial
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import type { ParametrsType } from '@/UI/types/pagination-table';

export interface IMaterialTableListProps extends IDataTestidProp {
  defaultInstans?: InstansMaterial;
  noFilter?: boolean;
  light?: boolean;
  hiddenIds?: number[];
}

export type TTypeMaterial = 'TYPE' | 'SUBTYPE';
export type TCharacter =
  | 'areaCrossSectional'
  | 'acrossFlats'
  | 'height'
  | 'length'
  | 'massPerMeter'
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
  workpieceMassFormulaKey?: string | null;
}

export interface ISubtypeMaterial {
  name: string;
  id: number;
  ban: boolean;
  instance_type: number;
  density: number;
  typeMaterials: ITypeMaterial[];
}
export interface IModalTypeProps extends IYModal {
  typeMaterial: ITypeMaterial | null;
  subtypeMaterial?: ISubtypeMaterial;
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
      workpieceMassFormulaKey: string | null;
      typeMaterial: ITypeMaterial;
    }
  );
}

export interface IModalSubtypeProps extends IYModal {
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
      typeIds: number[];
    }
  );

  (e: 'unmount-update-type', typeMaterial: ModelTypeMaterial): void;
}
export interface IMaterialCharacter {
  id: number;
  isActive: boolean;
  name: string;
  measure: string;
  type: MaterialCharacterTypeEnum;
}

export interface IModalAddEditMatProps extends IDataTestidProp {
  typeObject?: TTypeMaterial;
  typeMaterial: any;
  instance?: number;
}

export interface IModalBaseMaterialProps extends IDataTestidProp {
  getOneMaterial?: boolean;
  instanMaterial?: InstansMaterial;
  listMaterial?: any[];
  light?: boolean;
  title?: string;
}

export interface IModalMaterialInformationProps
  extends IDataTestidProp,
    IYModal {
  id?: number | null;
}

export interface IModalMaterialInformationEmits extends IYModalEmit {}

export interface ITableMaterialProps extends IDataTestidProp {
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

export interface ITableNodeProps extends IDataTestidProp {
  izd?: any;
  border_show?: boolean;
  css?: string;
  no_show_izd?: string;
  no_show_cb?: string;
  no_show_det?: string;
  title?: string;
  type_izd?: string;
}

export interface IMaterialTableListEmits {
  (e: 'unmount-set', id: number | null, type: PaginationTableTypes): void;
}

export type TMaterialSelectionParams = Omit<ParametrsType, 'id'> & {
  id: number | null;
};

export interface IMaterialTableListRef {
  getMaterialById(id: number): ModelMaterial | undefined;
}
