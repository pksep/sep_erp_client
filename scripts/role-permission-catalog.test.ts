import { describe, expect, it } from 'bun:test';
import type { IPermissionCatalogItem } from '../src/stores/interfaces/permissions/interface';
import { buildRolePermissionCatalogGroups } from '../src/views/Settings/helpers/role-permission-catalog';

/** Создаёт полный ресурс каталога с контролируемыми идентификаторами прав. */
const resource = (
  id: number,
  code: string,
  parentId: number | null,
  permissionIds: number[] = [],
  sortOrder = id
): IPermissionCatalogItem => ({
  id,
  code,
  parent_id: parentId,
  title: code,
  description: '',
  sort_order: sortOrder,
  is_active: true,
  permissions: permissionIds.map(permissionId => ({
    id: permissionId,
    resource_id: id,
    action: 'view',
    description: ''
  }))
});

/** Моделирует исходную серверную иерархию баз и вложенных файлов редакторов. */
const createCatalog = (): IPermissionCatalogItem[] => [
  resource(1, 'catalog', null),
  resource(2, 'catalog.products', 1, [11], 10),
  resource(3, 'catalog.companies', 1, [12], 90),
  resource(4, 'files', null),
  resource(5, 'files.library', 4, [21, 22, 23, 24], 10),
  resource(6, 'files.attachments', 4, [], 20),
  resource(7, 'files.attachments.product', 6, [31, 32, 33], 10),
  resource(8, 'files.attachments.detal', 6, [41, 42, 43], 20)
];

describe('role permission catalog presentation', () => {
  it('moves the existing file library to the end of Bases without mutating API data', () => {
    const catalog = createCatalog();
    const original = JSON.stringify(catalog);
    const groups = buildRolePermissionCatalogGroups(catalog);

    expect(groups[0].resources.map(item => item.resource.code)).toEqual([
      'catalog.products',
      'catalog.companies',
      'files.library'
    ]);
    expect(groups[0].resources[2].resource).toBe(catalog[4]);
    expect(
      groups[0].resources[2].resource.permissions.map(item => item.id)
    ).toEqual([21, 22, 23, 24]);
    expect(JSON.stringify(catalog)).toBe(original);
  });

  it('renders editor attachments as direct rows, preserving every permission exactly once', () => {
    const catalog = createCatalog();
    const groups = buildRolePermissionCatalogGroups(catalog);
    const displayedIds = groups.flatMap(group =>
      group.resources.flatMap(item =>
        item.resource.permissions.map(permission => permission.id)
      )
    );
    const originalIds = catalog.flatMap(item =>
      item.permissions.map(permission => permission.id)
    );

    expect(
      groups[1].resources.map(item => [item.resource.code, item.depth])
    ).toEqual([
      ['files.attachments.product', 0],
      ['files.attachments.detal', 0]
    ]);
    expect(displayedIds.sort((left, right) => left - right)).toEqual(
      originalIds.sort((left, right) => left - right)
    );
    expect(new Set(displayedIds).size).toBe(displayedIds.length);
  });

  it('keeps the library in its original group if the target category is absent', () => {
    const groups = buildRolePermissionCatalogGroups(
      createCatalog().filter(item => item.code !== 'catalog')
    );

    expect(groups[0].resources[0].resource.code).toBe('files.library');
    expect(groups[0].resources[0].resource.permissions).toHaveLength(4);
  });

  it('does not duplicate a library already belonging to Bases', () => {
    const catalog = createCatalog();
    catalog[4].parent_id = 1;
    const groups = buildRolePermissionCatalogGroups(catalog);

    expect(
      groups
        .flatMap(group => group.resources)
        .filter(item => item.resource.code === 'files.library')
    ).toHaveLength(1);
    expect(groups[0].resources.at(-1)?.resource.code).toBe('files.library');
  });

  it('preserves a folder with its own rights and leaves other nesting intact', () => {
    const catalog = createCatalog();
    catalog[5].permissions = resource(6, 'files.attachments', 4, [
      99
    ]).permissions;
    catalog.push(resource(9, 'catalog.products.details', 2, [100]));
    const groups = buildRolePermissionCatalogGroups(catalog);

    expect(groups[1].resources[0].resource.code).toBe('files.attachments');
    expect(groups[1].resources[0].resource.permissions[0].id).toBe(99);
    expect(groups[1].resources[1].depth).toBe(1);
    expect(groups[0].resources[1].resource.code).toBe(
      'catalog.products.details'
    );
    expect(groups[0].resources[1].depth).toBe(1);
  });

  it('handles an empty catalog', () => {
    expect(buildRolePermissionCatalogGroups([])).toEqual([]);
  });

  it('uses the short resource heading only in the two matching Figma categories', () => {
    const groups = buildRolePermissionCatalogGroups([
      resource(1, 'production', null),
      resource(2, 'control', null),
      resource(3, 'files', null)
    ]);

    expect(groups.map(group => group.resourceHeading)).toEqual([
      'Раздел',
      'Раздел',
      undefined
    ]);
  });
});
