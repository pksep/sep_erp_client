export type TPermissionAction =
  | 'view'
  | 'create'
  | 'update'
  | 'archive'
  | 'attach'
  | 'detach';

export interface IPermissionRequirement {
  resource: string;
  action: TPermissionAction;
}

/** Идентификаторы системных ролей, участвующих в специальных политиках. */
export enum SystemRoleIdEnum {
  Administrator = 1
}

/** Требование конкретной системной роли без привязки к разрешению ресурса. */
export interface ISystemRoleRequirement {
  systemRoleId: SystemRoleIdEnum;
}

export type TPermissionPolicy =
  | IPermissionRequirement
  | ISystemRoleRequirement
  | Readonly<{ anyOf: readonly IPermissionRequirement[] }>
  | Readonly<{ allOf: readonly IPermissionRequirement[] }>;

export interface IEffectivePermission {
  permission_id: number;
  resource_code: string;
  action: TPermissionAction;
}

export interface IUserPermissionsResponse {
  roleId: number;
  permissionsVersion: number;
  permissions: IEffectivePermission[];
}

export interface IAuthorizationPermission {
  id: number;
  resource_id: number;
  action: TPermissionAction;
  description: string;
}

export interface IPermissionCatalogItem {
  id: number;
  code: string;
  parent_id: number | null;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  permissions: IAuthorizationPermission[];
}

export interface IRolePermissionsResponse {
  roleId: number;
  roleName: string;
  isSystem: boolean;
  permissionsVersion: number;
  permissionIds: number[];
}

export interface IUpdateRolePermissionsPayload {
  roleId: number;
  permissionsVersion: number;
  permissionIds: number[];
}

export type TUserFeatureAccess = 'chat.ai' | 'chat.clients' | 'chat.calls';

export interface IUserFeatureAccessUser {
  userId: number;
  initial: string;
  tabel: string;
  features: TUserFeatureAccess[];
}

export interface IUserFeatureAccessSnapshot {
  revision: number;
  callsAvailable?: boolean;
  users: IUserFeatureAccessUser[];
}

export interface IUserFeatureAccessChange {
  userId: number;
  feature: TUserFeatureAccess;
  allowed: boolean;
}

export interface IUpdateUserFeatureAccessPayload {
  revision: number;
  changes: IUserFeatureAccessChange[];
}
