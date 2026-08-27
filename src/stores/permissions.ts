import useAuthorizationApi from '@/api/authorization';
import {
  IUserPermissionsResponse,
  TPermissionPolicy,
  TPermissionAction
} from '@/stores/interfaces/permissions/interface';
import { defineStore } from 'pinia';

const { getMyPermissions } = useAuthorizationApi();

const LEGACY_RESOURCE_MAP: Record<string, string> = {
  actions: 'control.actions',
  archive: 'control.archive',
  assembly: 'production.assembly',
  baseBuyer: 'catalog.companies',
  baseCbed: 'catalog.cbeds',
  baseDetal: 'catalog.detals',
  baseEquipment: 'catalog.equipment',
  baseFile: 'files.library',
  baseMaterial: 'catalog.materials',
  baseProduct: 'catalog.products',
  baseProvider: 'catalog.companies',
  baseTech: 'catalog.inventory',
  baseTools: 'catalog.tools',
  companyBase: 'catalog.companies',
  contactBase: 'catalog.contacts',
  issueShipments: 'shipping.tasks',
  marks: 'control.marks',
  metalloworking: 'production.metalworking',
  production: 'production.overview',
  sclad: 'warehouse.overview',
  settings: 'settings.overview',
  trash: 'control.waste',
  workResult: 'general.work-results',
  writeOff: 'control.write-off'
};

const LEGACY_CHILD_RESOURCE_MAP: Record<string, Record<string, string>> = {
  sclad: {
    completeSets: 'warehouse.completed-kits',
    deficitCbed: 'warehouse.cbed-deficit',
    deficitDetal: 'warehouse.detal-deficit',
    deficitMaterial: 'warehouse.material-deficit',
    deficitProduction: 'warehouse.product-deficit',
    orderingSuppliers: 'warehouse.supplier-orders',
    receiptsWarehouseForSuppliersAndProduction: 'warehouse.receipts',
    residuals: 'warehouse.product-residuals',
    revision: 'warehouse.revision',
    shippingTasks: 'warehouse.shipping-tasks',
    stockOrderAssembly: 'warehouse.assembly-orders',
    stockOrderMetalworking: 'warehouse.metalworking-orders'
  },
  settings: {
    backup: 'settings.backups',
    deficit: 'settings.deficit',
    employees: 'settings.employees',
    equipment: 'settings.equipment',
    material: 'settings.materials',
    nonProductionEquipmentAndInventory: 'settings.inventory',
    normHours: 'settings.norm-hours',
    notifications: 'settings.notifications',
    operations: 'settings.operations',
    positionEmployees: 'settings.positions',
    roles: 'settings.roles',
    timeTracking: 'settings.time-tracking',
    toolsAndAccessories: 'settings.tools'
  }
};

/** Сопоставляет старую операцию с действием нормализованного каталога. */
const resolveLegacyAction = (
  accessType: string,
  resource: string
): TPermissionAction => {
  // Чтение старой модели полностью соответствует просмотру новой модели.
  if (accessType === 'read') return 'view';
  // Создание резервной копии было записывающей операцией, но не обновлением.
  if (resource === 'settings.backups') return 'create';
  // changeEverything и другие старые записывающие признаки переходят в update.
  return 'update';
};

export const usePermissionsStore = defineStore('permissions', {
  state: () => ({
    _permissionKeys: [] as string[],
    _roleId: null as number | null,
    _permissionsVersion: null as number | null,
    _loaded: false,
    _available: false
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
      },
    canLegacyRoleAccess:
      state =>
      (
        relativeItem: string,
        accessType: string,
        childItem?: string,
        isChild = false
      ): boolean => {
        // Дочерний ресурс разрешается только по явной таблице соответствия.
        const resource = isChild
          ? LEGACY_CHILD_RESOURCE_MAP[relativeItem]?.[childItem ?? '']
          : LEGACY_RESOURCE_MAP[relativeItem];
        // Неописанная функциональность считается ещё не покрытой ролями.
        if (!resource) return true;
        // Известное старое требование запрещается без загруженной матрицы.
        if (!state._available) return false;
        // Решение принимается исключительно по загруженной новой матрице.
        const action = resolveLegacyAction(accessType, resource);
        return state._permissionKeys.includes(`${resource}:${action}`);
      }
  },
  actions: {
    /** Загружает разрешения один раз для текущей сессии. */
    async loadPermissions(force = false): Promise<void> {
      if (this._loaded && !force) return;

      try {
        const response: IUserPermissionsResponse = await getMyPermissions();
        this._permissionKeys = response.permissions.map(
          permission => `${permission.resource_code}:${permission.action}`
        );
        this._roleId = response.roleId;
        this._permissionsVersion = response.permissionsVersion;
        this._available = true;
      } catch (error) {
        // Ошибка очищает права и оставляет зарегистрированные действия закрытыми.
        console.error('Не удалось загрузить разрешения пользователя', error);
        this._permissionKeys = [];
        this._roleId = null;
        this._permissionsVersion = null;
        this._available = false;
      } finally {
        this._loaded = true;
      }
    },
    clearPermissions(): void {
      this._permissionKeys = [];
      this._roleId = null;
      this._permissionsVersion = null;
      this._loaded = false;
      this._available = false;
    }
  }
});
