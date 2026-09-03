import { usePermissionsStore } from '@/stores/permissions';
import { getCatalogEntityViewPermission } from '@/utils/permissions/permission-policies';

/** Возвращает единые проверки доступа к краткой информации сущностей каталогов. */
export const useCatalogEntityPermissions = () => {
  const permissionsStore = usePermissionsStore();

  /** Проверяет право просмотра базы, к которой относится сущность. */
  const canViewCatalogEntity = (entityType?: string): boolean => {
    const permission = getCatalogEntityViewPermission(entityType);

    // Непокрытые типы сохраняют принятое в проекте поведение по умолчанию.
    return !permission || permissionsStore.canRequirement(permission);
  };

  return {
    canViewCatalogEntity,
    getCatalogEntityViewPermission
  };
};
