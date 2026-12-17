import { WorkStartCalcTypeLabelEnum } from '@/utils/enums';
import {
  OperationTehCutType,
  OperationTehTypeEntity
} from '@/views/Settings/enum';
import { IUser } from '@/stores/interfaces/users';
import {
  EnumSubdivision,
  ModelTypeOperation,
  WorkStartCalcType
} from '@pksep/zod-shared';
import { IFlatPermissionResource } from '@/components/RoliUser/interface/interface';
import { IEquipmentSortItem } from '@/utils/types/types';
import { IListType } from '@/layouts/interfaces/interfaces';
export type TRoleCategoryKey =
  | 'base'
  | 'settings'
  | 'production'
  | 'sclad'
  | 'others';
export type TRoleCategory = Record<
  TRoleCategoryKey,
  {
    values: string[];
    title: string;
  }
>;

export interface IOperationTehOption {
  id: number;
  name: string;
  hourlyCost: number;
  preparatory: boolean;
  auxiliary: boolean;
  main: boolean;
  CNC: boolean;
  cut: OperationTehCutType | null;
  usersId: number[];
  metaloworking: boolean;
  assembly: boolean;
  sclad: boolean;
  preTimeMinute: number;
  helperTimeMinute: number;
  equipmentIds?: number[];
  workStartCalcType: WorkStartCalcType;
  workStartCalcTypeLabel: WorkStartCalcTypeLabelEnum;
}

export interface IOperationTehTableItem extends ModelTypeOperation {
  id: number;
  hourlyCost?: number;
  subdivisions: EnumSubdivision[];
  metaloworking: boolean;
  assembly: boolean;
  sclad: boolean;
  equipmentIds?: number[];
  equipmentSort?: IEquipmentSortItem[];
  equipments?: IListType[];
  preTimeMinute: number;
  helperTimeMinute: number;
}

export interface IOperationTehPageState {
  operations: IOperationTehTableItem[];
  loader: boolean;
  isTableLoading: boolean;
  isErrorFetch: boolean;
  getUsers: IUser[];
  isShowModal: boolean;
  isShowConfirm: boolean;
  titleModal: string;
  currentOperation: IOperationTehTableItem | null;
  typeEntity: OperationTehTypeEntity;
}

export type TSettingsPaginationTableKey = 'type' | 'subType';
export type TSettingsMaterialTableKey = TSettingsPaginationTableKey;

export interface IPermissionCatalogGroup {
  id: number;
  code: string;
  title: string;
  resourceHeading?: string;
  resources: IFlatPermissionResource[];
}

export interface IRolePermissionPageState {
  selectedRoleId: number | null;
  roles: { key: string; value: string }[];
  selectedPermissionIds: number[];
  originalPermissionIds: number[];
  loader: boolean;
  saving: boolean;
}
