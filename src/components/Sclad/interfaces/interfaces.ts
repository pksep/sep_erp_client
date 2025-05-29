import {
  EntityTypes,
  IzdType,
  ModelProductDeficit,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';

import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';

export enum TypeComing {
  metalloworking = 'Металлообработка',
  provider = 'Поставщики',
  assembly = 'Сборка'
}

export enum AssemblyTypeIzdEnum {
  cbed = IzdType.cbed,
  prod = IzdType.product
}

export interface IModalEditTreatmentProps extends IDataTestidProp {
  treatment: any;
  type_treatment: string;
}

export interface IModalMarkProps extends IDataTestidProp {
  maxByComplect?: number;
  isHideComplet?: boolean;
  operationId?: number;
  id?: number;
  typeIzd?: ProductionOperationType;
  tOperationId?: number;
  markId?: number;
  update?: boolean;
  productionTaksId?: number;
}

export interface IModalNeedShipmentsToScladProps extends IDataTestidProp {
  type: string;
  id: number;
  acess: boolean;
}

export interface IModalNormTimeOperationProps extends IDataTestidProp {
  type: IzdType.cbed | 'det' | IzdType.product;
  izdelie: any;
}

export interface IModalShComplitList extends IDataTestidProp {
  shipmentId: number;
  dataTestid?: string;
}

export interface IModalShipmentsToIzedProps extends IDataTestidProp {
  id: number;
  type: EntityTypes;
  only_byer_order?: boolean;
  acess?: boolean;
}

export interface IModalStartProductionProps extends IDataTestidProp, IYModal {
  parametrs: {
    izd: any | ModelProductDeficit;
    type: IzdType;
  } | null;
  acess?: boolean;
}

export type TModalStartProductionSave<T> = T & { myQuantity: string };

export interface IModalStartProductionEmit<T = any | ModelProductDeficit> {
  (e: 'unmount-close'): void;
  (e: 'unmount-save', res: TModalStartProductionSave<T>[]): void;
}

export interface IModalStockOrderProps extends IDataTestidProp {
  selectStockOrderId: number;
  typeOpen?: string;
}

export interface IModalWorkersForIzdProps extends IDataTestidProp {
  metall?: any;
  ass?: any;
  izd?: any | null;
}

export interface IModalWorkingsOperationsProps extends IDataTestidProp {
  is_type: 'metall' | 'ass';
  working_arr?: any[];
  onlySelected?: boolean;
}

export interface IOperationPathInfoProps extends IDataTestidProp {
  isAssembly?: boolean;
  tp: any;
  izdeles: any;
}

export interface ISelectTypeComingProps extends IDataTestidProp {
  typeComing: TypeComing;
}
