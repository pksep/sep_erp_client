import type {
  IPermissionCatalogItem,
  IRolePermissionsResponse
} from '@/stores/interfaces/permissions/interface';

/** Данные редактора разрешений одной страницы, включая версию выбранной роли. */
export interface IRolePermissionsState {
  catalog: IPermissionCatalogItem[];
  selectedRolePermissions: IRolePermissionsResponse | null;
  fetchCatalog(force?: boolean): Promise<IPermissionCatalogItem[]>;
  fetchRolePermissions(roleId: number): Promise<IRolePermissionsResponse>;
  saveRolePermissions(
    permissionIds: number[]
  ): Promise<IRolePermissionsResponse>;
  clearSelectedRole(): void;
}
