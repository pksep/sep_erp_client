import { describe, expect, it } from 'vitest';
import {
  parsePermissionCatalogResponse,
  parseRolePermissionsResponse,
  parseUserPermissionsResponse
} from '@/api/extensions/authorization-response';
import { parseOnlineBoardFilters } from '@/views/OnlineBoard/query';
import { getWorkpieceCharacteristicsPayload } from '@/layouts/extensions/detal-payload';

describe('permission response boundary', () => {
  const permissions = {
    roleId: 2,
    permissionsVersion: 7,
    permissions: [
      { permission_id: 3, resource_code: 'warehouse', action: 'view' }
    ]
  };

  it('keeps effective grants and the version unchanged', (): void => {
    expect(parseUserPermissionsResponse(permissions)).toEqual(permissions);
    expect(
      parseUserPermissionsResponse({ ...permissions, permissions: [] })
    ).toEqual({ ...permissions, permissions: [] });
  });

  it.each([
    null,
    [],
    { ...permissions, roleId: '2' },
    { ...permissions, permissionsVersion: 0.5 },
    {
      ...permissions,
      permissions: [
        {
          permission_id: 3,
          resource_code: 'warehouse',
          action: 'delete-everything'
        }
      ]
    },
    {
      ...permissions,
      permissions: [{ resource_code: 'warehouse', action: 'view' }]
    }
  ])('rejects invalid effective grants: %j', (value): void => {
    expect(() => parseUserPermissionsResponse(value)).toThrow();
  });

  it('checks both role responses and nested catalog entries', (): void => {
    const role = {
      roleId: 2,
      roleName: 'Engineer',
      isSystem: false,
      permissionsVersion: 7,
      permissionIds: [3]
    };
    const catalog = [
      {
        id: 1,
        code: 'warehouse',
        parent_id: null,
        title: 'Stock',
        description: '',
        sort_order: 0,
        is_active: true,
        permissions: [
          { id: 3, resource_id: 1, action: 'view', description: '' }
        ]
      }
    ];
    expect(parseRolePermissionsResponse(role)).toEqual(role);
    expect(parsePermissionCatalogResponse(catalog)).toEqual(catalog);
    expect(() =>
      parseRolePermissionsResponse({ ...role, permissionIds: ['3'] })
    ).toThrow();
    expect(() =>
      parsePermissionCatalogResponse([{ ...catalog[0], permissions: [{}] }])
    ).toThrow();
  });
});

describe('form and route contracts', () => {
  it('accepts only known order sources and keeps single and multiple IDs', (): void => {
    expect(
      parseOnlineBoardFilters({ orderFilterType: 'buyer', ordersIds: '12' })
        .byOrder
    ).toEqual({ customer: 'buyer', orderId: [12] });
    expect(
      parseOnlineBoardFilters({
        orderFilterType: 'sclad',
        ordersIds: ['12', '13']
      }).byOrder
    ).toEqual({ customer: 'sclad', orderId: [12, 13] });
    expect(
      parseOnlineBoardFilters({ orderFilterType: 'unexpected' }).byOrder
    ).toEqual({ customer: null, orderId: null });
  });

  it('normalizes numeric form values without changing nested or calculated fields', (): void => {
    const payload = getWorkpieceCharacteristicsPayload([
      { key: 'length', znach: '1,25' },
      { key: 'width', znach: Infinity },
      { key: 'mass', znach: 100 },
      { key: 'trash', znach: 100 },
      { key: 'dxl', znach: 100 },
      // @ts-expect-error Runtime legacy input must not create arbitrary payload fields.
      { key: 'unexpected', znach: 100 }
    ]);
    expect(payload.length).toBe(1.25);
    expect(payload.width).toBe(0);
    expect(payload.mass).toBe(0);
    expect(payload.trash).toBe(0);
    expect(payload.dxl).toEqual({ d: 0, l: 0 });
    expect(payload).not.toHaveProperty('unexpected');
    expect(getWorkpieceCharacteristicsPayload(null).length).toBe(0);
  });
});
