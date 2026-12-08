import useAuthorizationApi from '@/api/authorization';
import {
  IUserPermissionsResponse,
  TPermissionPolicy,
  TPermissionAction
} from '@/stores/interfaces/permissions/interface';
import { acceptHMRUpdate, defineStore } from 'pinia';

const { getMyPermissions } = useAuthorizationApi();

export const usePermissionsStore = defineStore('permissions', {
  state: () => ({
    _permissionKeys: [] as string[],
    _roleId: null as number | null,
    _permissionsVersion: null as number | null,
    _pending: null as Promise<void> | null,
    _available: false,
    _loadRequestId: 0
  }),
  getters: {
    isLoaded: state => state._available && !state._pending,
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
      if (this._pending) {
        const requestId = this._loadRequestId;
        await this._pending;
        // После изменения роли нужен снимок, запрошенный уже после сохранения.
        // Очистка сессии или более новый запрос отменяют прежнее обновление.
        if (!force || requestId !== this._loadRequestId) {
          if (this._pending) await this._pending;
          return;
        }
      }

      if (this._available && !force) return;

      const requestId = ++this._loadRequestId;
      this._pending = this.fetchPermissions(requestId);

      return this._pending;
    },

    /** Применяет ответ только к той сессии, в которой начался запрос. */
    async fetchPermissions(requestId: number): Promise<void> {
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
        console.error('Не удалось загрузить разрешения пользователя', error);
        this._permissionKeys = [];
        this._roleId = null;
        this._permissionsVersion = null;
        this._available = false;
      } finally {
        if (requestId === this._loadRequestId) this._pending = null;
      }
    },
    /** Очищает матрицу и отменяет применение незавершённой загрузки. */
    clearPermissions(): void {
      this._loadRequestId += 1;
      this._permissionKeys = [];
      this._roleId = null;
      this._permissionsVersion = null;
      this._pending = null;
      this._available = false;
    }
  }
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePermissionsStore, import.meta.hot));
}
