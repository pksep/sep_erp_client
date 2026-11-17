import { reactive, ref } from 'vue';
import useAuthorizationApi from '@/api/authorization';
import type {
  IPermissionCatalogItem,
  IRolePermissionsResponse
} from '@/stores/interfaces/permissions/interface';
import type { IRolePermissionsState } from '../interface/role-permissions-state';

/** Изолирует каталог и редактируемую роль в рамках одного экрана. */
export function useRolePermissions(): IRolePermissionsState {
  const api = useAuthorizationApi();
  const catalog = ref<IPermissionCatalogItem[]>([]);
  const selectedRolePermissions = ref<IRolePermissionsResponse | null>(null);
  let catalogLoaded = false;

  /** Повторно использует каталог до явного запроса обновления. */
  async function fetchCatalog(
    force = false
  ): Promise<IPermissionCatalogItem[]> {
    // Не помечаем каталог загруженным при ошибке API.
    if (catalogLoaded && !force) return catalog.value;

    catalog.value = await api.getPermissionCatalog();
    catalogLoaded = true;

    return catalog.value;
  }

  /** Загружает разрешения вместе с серверной версией выбранной роли. */
  async function fetchRolePermissions(
    roleId: number
  ): Promise<IRolePermissionsResponse> {
    // При ошибке запроса сохраняем последний успешный снимок.
    selectedRolePermissions.value = await api.getRolePermissions(roleId);

    return selectedRolePermissions.value;
  }

  /** Сохраняет полный набор разрешений с проверкой версии на сервере. */
  async function saveRolePermissions(
    permissionIds: number[]
  ): Promise<IRolePermissionsResponse> {
    if (!selectedRolePermissions.value)
      throw new Error('Сначала выберите роль');

    // Нормализация и optimistic version остаются частью прежнего контракта.
    selectedRolePermissions.value = await api.updateRolePermissions({
      roleId: selectedRolePermissions.value.roleId,
      permissionsVersion: selectedRolePermissions.value.permissionsVersion,
      permissionIds: [...new Set(permissionIds)].sort(
        (left, right) => left - right
      )
    });

    return selectedRolePermissions.value;
  }

  /** Сбрасывает выбранную роль, сохраняя каталог открытой страницы. */
  function clearSelectedRole(): void {
    // Каталог пригодится при выборе следующей роли.
    selectedRolePermissions.value = null;
  }

  return reactive({
    catalog,
    selectedRolePermissions,
    fetchCatalog,
    fetchRolePermissions,
    saveRolePermissions,
    clearSelectedRole
  });
}
