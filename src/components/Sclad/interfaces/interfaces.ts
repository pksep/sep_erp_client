import {
  EntityTypes,
  IzdType,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';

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
  isHideComplet?: boolean;
  operationId?: number;
  id?: number;
  typeIzd?: ProductionOperationType;
  tOperationId?: number;
  markId?: number;
  update?: boolean;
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

export interface IModalShipmentsToIzedProps {
  id: number;
  type: EntityTypes;
  only_byer_order?: boolean;
  acess?: boolean;
}

export interface IModalStartProductionProps {
  parametrs: {
    izd: any;
    type: ActionObjectTypes;
  };
}

export interface IModalWorkerProps {
  select_worker_id: number;
  type_open?: string;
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
  tp: any;
  izdeles: any;
}

export interface ISelectTypeComingProps {
  typeComing: TypeComing;
}
