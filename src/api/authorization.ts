import {
  parseUserPermissionsResponse,
  parseRolePermissionsResponse,
  parsePermissionCatalogResponse
} from '@/api/extensions/authorization-response';
import serverApi from '@/utils/api/server-api';
import {
  IPermissionCatalogItem,
  IRolePermissionsResponse,
  IUpdateRolePermissionsPayload,
  IUpdateUserFeatureAccessPayload,
  IUserFeatureAccessSnapshot,
  IUserPermissionsResponse
} from '@/stores/interfaces/permissions/interface';

const USER_FEATURES = ['chat.ai', 'chat.clients', 'chat.calls'] as const;

/** Проверяет обычный JSON-объект перед чтением ответа API. */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Проверяет стабильный код персонального разрешения. */
const isUserFeature = (
  value: unknown
): value is (typeof USER_FEATURES)[number] =>
  USER_FEATURES.some(feature => feature === value);

/** Разбирает снимок персональных доступов без небезопасного приведения типов. */
const parseUserFeatureAccessSnapshot = (
  value: unknown
): IUserFeatureAccessSnapshot => {
  if (!isRecord(value) || !Number.isSafeInteger(value.revision)) {
    throw new Error('Сервер вернул некорректную версию персональных доступов');
  }

  if (!Array.isArray(value.users)) {
    throw new Error('Сервер вернул некорректный список сотрудников');
  }

  const users = value.users.map(user => {
    if (
      !isRecord(user) ||
      !Number.isSafeInteger(user.userId) ||
      typeof user.initial !== 'string' ||
      typeof user.tabel !== 'string' ||
      !Array.isArray(user.features) ||
      !user.features.every(isUserFeature)
    ) {
      throw new Error('Сервер вернул некорректный доступ сотрудника');
    }

    return {
      userId: Number(user.userId),
      initial: user.initial,
      tabel: user.tabel,
      features: user.features
    };
  });

  return {
    revision: Number(value.revision),
    callsAvailable: value.callsAvailable === true,
    users
  };
};

const useAuthorizationApi = () => {
  /** Загружает эффективные разрешения текущего пользователя. */
  const getMyPermissions = async (): Promise<IUserPermissionsResponse> => {
    const response = await serverApi.get('/authorization/me', { parsed: true });
    return parseUserPermissionsResponse(response);
  };

  /** Загружает полный каталог ресурсов и разрешений для управления ролями. */
  const getPermissionCatalog = async (): Promise<IPermissionCatalogItem[]> => {
    const response = await serverApi.get('/authorization/catalog', {
      parsed: true
    });
    return parsePermissionCatalogResponse(response);
  };

  /** Загружает назначенные разрешения выбранной роли. */
  const getRolePermissions = async (
    roleId: number
  ): Promise<IRolePermissionsResponse> => {
    const response = await serverApi.get(`/authorization/roles/${roleId}`, {
      parsed: true
    });
    return parseRolePermissionsResponse(response);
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
    return parseRolePermissionsResponse(response);
  };

  /** Загружает персональные доступы сотрудников к разделам Чата. */
  const getUserFeatureAccess =
    async (): Promise<IUserFeatureAccessSnapshot> => {
      const response: unknown = await serverApi.get(
        '/authorization/user-features?includeCalls=1',
        { parsed: true }
      );

      return parseUserFeatureAccessSnapshot(response);
    };

  /** Атомарно применяет перечисленные изменения персональных доступов. */
  const updateUserFeatureAccess = async (
    payload: IUpdateUserFeatureAccessPayload
  ): Promise<IUserFeatureAccessSnapshot> => {
    const response: unknown = await serverApi.put(
      '/authorization/user-features?includeCalls=1',
      payload,
      {
        parsed: true,
        request: {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          }
        }
      }
    );

    return parseUserFeatureAccessSnapshot(response);
  };

  return {
    getMyPermissions,
    getPermissionCatalog,
    getRolePermissions,
    updateRolePermissions,
    getUserFeatureAccess,
    updateUserFeatureAccess
  };
};

export default useAuthorizationApi;
