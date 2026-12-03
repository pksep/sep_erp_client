import type { IFlatPermissionResource } from '@/components/RoliUser/interface/interface';
import type { IPermissionCatalogItem } from '@/stores/interfaces/permissions/interface';
import type { IPermissionCatalogGroup } from '@/views/Settings/interface';

/** Сортирует ресурсы по порядку каталога и стабильному идентификатору. */
const compareResources = (
  left: IPermissionCatalogItem,
  right: IPermissionCatalogItem
): number => {
  // Одинаковый sort_order разрешается стабильным первичным ключом.
  return left.sort_order - right.sort_order || left.id - right.id;
};

/** Разворачивает дерево для таблицы, сохраняя идентификаторы разрешений. */
const flattenResources = (
  catalog: IPermissionCatalogItem[],
  parentId: number,
  excludedResourceId?: number,
  depth = 0
): IFlatPermissionResource[] => {
  // Сортировка выполняется на новом массиве и не изменяет серверный каталог.
  const children = catalog
    .filter(
      resource =>
        resource.parent_id === parentId && resource.id !== excludedResourceId
    )
    .sort(compareResources);

  // Техническая папка вложений в макете не имеет отдельной строки и отступа.
  return children.flatMap(resource => {
    if (
      resource.code === 'files.attachments' &&
      resource.permissions.length === 0
    ) {
      return flattenResources(catalog, resource.id, excludedResourceId, depth);
    }

    // Для остальных веток сохраняются прежние строки и уровни вложенности.
    return [
      { resource, depth },
      ...flattenResources(catalog, resource.id, excludedResourceId, depth + 1)
    ];
  });
};

/** Формирует группы страницы ролей в порядке макета, не меняя сами права. */
export const buildRolePermissionCatalogGroups = (
  catalog: IPermissionCatalogItem[]
): IPermissionCatalogGroup[] => {
  // Перенос разрешён только при наличии группы-получателя: права не теряются.
  const catalogGroup = catalog.find(
    resource => resource.code === 'catalog' && resource.parent_id === null
  );
  const fileLibrary = catalog.find(
    resource => resource.code === 'files.library'
  );
  const movedResourceId =
    catalogGroup && fileLibrary ? fileLibrary.id : undefined;

  // Используется тот же серверный каталог; меняется только его представление.
  return catalog
    .filter(resource => resource.parent_id === null)
    .sort(compareResources)
    .map(group => {
      const resources = flattenResources(catalog, group.id, movedResourceId);

      // База файлов завершает список баз и сохраняет существующие CRUD-права.
      if (group.id === catalogGroup?.id && fileLibrary) {
        resources.push(
          { resource: fileLibrary, depth: 0 },
          ...flattenResources(catalog, fileLibrary.id)
        );
      }

      // Эти две категории в макете используют короткую подпись первого столбца.
      const resourceHeading = ['production', 'control'].includes(group.code)
        ? 'Раздел'
        : undefined;

      return {
        id: group.id,
        code: group.code,
        title: group.title,
        resourceHeading,
        resources
      };
    });
};
