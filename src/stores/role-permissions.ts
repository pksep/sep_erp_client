import useAuthorizationApi from '@/api/authorization';
import {
  IPermissionCatalogItem,
  IRolePermissionsResponse
} from '@/stores/interfaces/permissions/interface';
import { defineStore } from 'pinia';

const { getPermissionCatalog, getRolePermissions, updateRolePermissions } =
  useAuthorizationApi();

export const useRolePermissionsStore = defineStore('role-permissions', {
  state: () => ({
    _catalog: [] as IPermissionCatalogItem[],
    _selectedRole: null as IRolePermissionsResponse | null,
    _catalogLoaded: false
  }),
  getters: {
    catalog: state => state._catalog,
    selectedRolePermissions: state => state._selectedRole
  },
  actions: {
    /** Загружает каталог один раз и обновляет его только по явному запросу. */
    async fetchCatalog(force = false): Promise<IPermissionCatalogItem[]> {
      // Повторное открытие роли не создаёт лишний запрос каталога.
      if (this._catalogLoaded && !force) return this._catalog;
      // Сервер возвращает только активные ресурсы и действия.
      this._catalog = await getPermissionCatalog();
      // Флаг выставляется только после успешного ответа.
      this._catalogLoaded = true;
      // Загруженный каталог используется страницей для построения групп.
      return this._catalog;
    },

    /** Загружает актуальную версию и разрешения выбранной роли. */
    async fetchRolePermissions(
      roleId: number
    ): Promise<IRolePermissionsResponse> {
      // Выбранная роль заменяется атомарно после успешного ответа.
      this._selectedRole = await getRolePermissions(roleId);
      // Ответ нужен странице для заполнения переключателей.
      return this._selectedRole;
    },

    /** Сохраняет полный набор выбранных разрешений с optimistic version. */
    async saveRolePermissions(
      permissionIds: number[]
    ): Promise<IRolePermissionsResponse> {
      // Без загруженной роли невозможно сформировать безопасный запрос версии.
      if (!this._selectedRole) {
        throw new Error('Сначала выберите роль');
      }

      // Идентификаторы нормализуются для стабильного запроса и сравнения.
      const normalizedPermissionIds = [...new Set(permissionIds)].sort(
        (left, right) => left - right
      );
      // Сервер проверяет permissionsVersion и отклоняет устаревшее изменение.
      this._selectedRole = await updateRolePermissions({
        roleId: this._selectedRole.roleId,
        permissionsVersion: this._selectedRole.permissionsVersion,
        permissionIds: normalizedPermissionIds
      });
      // Возвращается новая версия роли после фиксации транзакции.
      return this._selectedRole;
    },

    /** Очищает административное состояние страницы ролей. */
    clearSelectedRole(): void {
      // Каталог сохраняется, а выбранная роль сбрасывается.
      this._selectedRole = null;
    }
  }
});
