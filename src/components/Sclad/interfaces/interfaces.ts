import {
  EntityTypes,
  IzdType,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';

export enum TypeComing {
  metalloworking = 'Металлообработка',
  provider = 'Поставщики',
  assembly = 'Сборка'
}

export enum AssemblyTypeIzdEnum {
  cbed = IzdType.cbed,
  prod = IzdType.product
}

export interface IModalEditTreatmentProps {
  treatment: any;
  type_treatment: string;
}

export interface IModalMarkProps {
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

export interface IModalNeedShipmentsToScladProps {
  type: string;
  id: number;
  acess: boolean;
}

export interface IModalNormTimeOperationProps {
  type: IzdType.cbed | 'det' | IzdType.product;
  izdelie: any;
}

export interface IModalShComplitList {
  shipmentId: number;
  dataTestid?: string;
}

export interface IModalShipmentsToIzedProps {
  id: number;
  type: EntityTypes;
  only_byer_order?: boolean;
  acess?: boolean;
}

export interface IModalStartProductionProps {
  parametrs: {
    izd: any;
    type: IzdType;
  };
}

export interface IModalStockOrderProps {
  selectStockOrderId: number;
  typeOpen?: string;
}

export interface IModalWorkersForIzdProps {
  metall?: any;
  ass?: any;
  izd?: any | null;
}

export interface IModalWorkingsOperationsProps {
  parametrs: any[];
  is_type: 'metall' | 'ass';
  working_arr: any[];
  onlySelected: boolean;
}

export interface IOperationPathInfoProps {
  isAssembly?: boolean;
  tp: any;
  izdeles: any;
}

export interface ISelectTypeComingProps {
  typeComing: TypeComing;
}
