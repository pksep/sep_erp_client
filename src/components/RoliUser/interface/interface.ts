import {
  IPermissionCatalogItem,
  TPermissionAction
} from '@/stores/interfaces/permissions/interface';

export interface IFlatPermissionResource {
  resource: IPermissionCatalogItem;
  depth: number;
}

export interface IPermissionGroupProps {
  title: string;
  resourceHeading?: string;
  resources: IFlatPermissionResource[];
  selectedPermissionIds: number[];
  disabled?: boolean;
  disabledReason?: string;
  firstOpen?: boolean;
}

export interface IPermissionGroupEmit {
  (e: 'toggle-permission', permissionId: number, enabled: boolean): void;
  (
    e: 'toggle-action-permissions',
    permissionIds: number[],
    enabled: boolean
  ): void;
}

export interface IPermissionActionColumn {
  action: TPermissionAction;
  title: string;
}
