import useAuthorizationApi from '@/api/authorization';
import {
  IUserPermissionsResponse,
  TPermissionPolicy,
  TPermissionAction
} from '@/stores/interfaces/permissions/interface';
import { acceptHMRUpdate, defineStore } from 'pinia';
import { isServerUnavailable } from '@/utils/api/server-availability';

const { getMyPermissions } = useAuthorizationApi();

export const usePermissionsStore = defineStore('permissions', {
  state: () => ({
    _permissionKeys: [] as string[],
    _roleId: null as number | null,
    _permissionsVersion: null as number | null,
    _loaded: false,
    _available: false,
    _loadRequestId: 0
  }),
  getters: {
    isLoaded: state => state._loaded,
    can:
      state =>
      (resource: string, action: TPermissionAction): boolean => {
        // Зарегистрированное действие запрещается, пока матрица не загружена.
        if (!state._available) return false;
        return state._permissionKeys.includes(`${resource}:${action}`);
      },
    canRequirement:
      state =>
      (permission?: TPermissionPolicy): boolean => {
        // Отсутствие требования означает ещё не покрытую функциональность.
        if (!permission) return true;
        // Ошибка или незавершённая загрузка не выдаёт временный полный доступ.
        if (!state._available) return false;

        // Специальная политика проверяет системную роль независимо от матрицы.
        if ('systemRoleId' in permission) {
          return state._roleId === permission.systemRoleId;
        }

        // Для агрегированного экрана достаточно любого разрешения из политики.
        if ('anyOf' in permission) {
          return permission.anyOf.some(requirement =>
            state._permissionKeys.includes(
              `${requirement.resource}:${requirement.action}`
            )
          );
        }

        // Составное действие доступно только при наличии каждого разрешения.
        if ('allOf' in permission) {
          return permission.allOf.every(requirement =>
            state._permissionKeys.includes(
              `${requirement.resource}:${requirement.action}`
            )
          );
        }

        // Одиночное требование сохраняет прежнюю строгую проверку.
        return state._permissionKeys.includes(
          `${permission.resource}:${permission.action}`
        );
      }
  },
  actions: {
    /** Загружает разрешения один раз для текущей сессии. */
    async loadPermissions(force = false): Promise<void> {
      if (this._loaded && !force) return;
      const requestId = ++this._loadRequestId;

      try {
        const response: IUserPermissionsResponse = await getMyPermissions();
        // Ответ предыдущего входа не может вернуть его права после очистки.
        if (requestId !== this._loadRequestId) return;
        this._permissionKeys = response.permissions.map(
          permission => `${permission.resource_code}:${permission.action}`
        );
        this._roleId = response.roleId;
        this._permissionsVersion = response.permissionsVersion;
        this._available = true;
      } catch (error) {
        if (requestId !== this._loadRequestId) return;
        // Ошибка очищает права и оставляет зарегистрированные действия закрытыми.
        if (!isServerUnavailable()) {
          console.error('Не удалось загрузить разрешения пользователя', error);
        }
        this._permissionKeys = [];
        this._roleId = null;
        this._permissionsVersion = null;
        this._available = false;
      } finally {
        if (requestId === this._loadRequestId) this._loaded = true;
      }
    },
    /** Очищает матрицу и отменяет применение незавершённой загрузки. */
    clearPermissions(): void {
      this._loadRequestId += 1;
      this._permissionKeys = [];
      this._roleId = null;
      this._permissionsVersion = null;
      this._loaded = false;
      this._available = false;
    }
  }
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePermissionsStore, import.meta.hot));
}
