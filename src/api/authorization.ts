import serverApi from '@/utils/api/server-api';
import {
  IPermissionCatalogItem,
  IRolePermissionsResponse,
  IUpdateRolePermissionsPayload,
  IUserPermissionsResponse
} from '@/stores/interfaces/permissions/interface';

const useAuthorizationApi = () => {
  /** Загружает эффективные разрешения текущего пользователя. */
  const getMyPermissions = async (): Promise<IUserPermissionsResponse> => {
    const response = await serverApi.get('/authorization/me', { parsed: true });
    return response as unknown as IUserPermissionsResponse;
  };

  /** Загружает полный каталог ресурсов и разрешений для управления ролями. */
  const getPermissionCatalog = async (): Promise<IPermissionCatalogItem[]> => {
    const response = await serverApi.get('/authorization/catalog', {
      parsed: true
    });
    return response as unknown as IPermissionCatalogItem[];
  };

  /** Загружает назначенные разрешения выбранной роли. */
  const getRolePermissions = async (
    roleId: number
  ): Promise<IRolePermissionsResponse> => {
    const response = await serverApi.get(`/authorization/roles/${roleId}`, {
      parsed: true
    });
    return response as unknown as IRolePermissionsResponse;
  };

  /** Полностью заменяет набор разрешений роли с проверкой версии. */
  const updateRolePermissions = async (
    payload: IUpdateRolePermissionsPayload
  ): Promise<IRolePermissionsResponse> => {
    const response = await serverApi.put('/authorization/roles', payload, {
      parsed: true,
      request: {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      }
    });
    return response as unknown as IRolePermissionsResponse;
  };

  return {
    getMyPermissions,
    getPermissionCatalog,
    getRolePermissions,
    updateRolePermissions
  };
};

export default useAuthorizationApi;
