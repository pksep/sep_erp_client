import { WorkStartCalcTypeLabelEnum } from '@/utils/enums';
import { OperationTehCutType } from '@/views/Settings/enum';
import { WorkStartCalcType } from '@pksep/zod-shared';
import { IFlatPermissionResource } from '@/components/RoliUser/interface/interface';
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
  equipmentIds: number[];
  workStartCalcType: WorkStartCalcType;
  workStartCalcTypeLabel: WorkStartCalcTypeLabelEnum;
}

export type TSettingsPaginationTableKey = 'type' | 'subType';
export type TSettingsMaterialTableKey = TSettingsPaginationTableKey;

export interface IPermissionCatalogGroup {
  id: number;
  title: string;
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
