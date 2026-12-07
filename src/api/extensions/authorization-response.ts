import {
  EffectivePermissionSchema,
  PermissionCatalogItemSchema,
  PermissionResourceCodeSchema,
  RolePermissionSelectionSchema,
  EffectiveRolePermissionsSchema
} from '@pksep/zod-shared';
import { z } from 'zod';
import type {
  IPermissionCatalogItem,
  IRolePermissionsResponse,
  IUserPermissionsResponse
} from '@/stores/interfaces/permissions/interface';

// Право приложения приходит с ERP-сервера до обновления общего npm-пакета.
const appResourceCode = PermissionResourceCodeSchema.or(
  z.literal('apps.photo-search')
);

const effectivePermissions = EffectiveRolePermissionsSchema.extend({
  permissions: EffectivePermissionSchema.extend({
    // Новый раздел ERP не отменяет права на известные клиенту разделы.
    // Доступ проверяется по точному совпадению кода ресурса и действия.
    resource_code: z.string().regex(/^[a-z0-9]+(?:[._-][a-z0-9]+)*$/)
  }).array()
});

const permissionCatalog = PermissionCatalogItemSchema.extend({
  code: appResourceCode
}).array();

/** Проверяет JSON до передачи разрешений в хранилище. */
export const parseUserPermissionsResponse = (
  value: unknown
): IUserPermissionsResponse => {
  const result = effectivePermissions.parse(value);

  // Явная проекция сохраняет обязательность полей и при legacy strictNullChecks=false.
  return {
    roleId: result.roleId,
    permissionsVersion: result.permissionsVersion,
    permissions: result.permissions.map(permission => ({
      permission_id: permission.permission_id,
      resource_code: permission.resource_code,
      action: permission.action
    }))
  };
};

/** Проверяет снимок роли вместе с версией для конкурентного сохранения. */
export const parseRolePermissionsResponse = (
  value: unknown
): IRolePermissionsResponse => {
  const result = RolePermissionSelectionSchema.parse(value);

  return {
    roleId: result.roleId,
    roleName: result.roleName,
    isSystem: result.isSystem,
    permissionsVersion: result.permissionsVersion,
    permissionIds: result.permissionIds
  };
};

/** Проверяет каталог, включая разрешения каждого ресурса. */
export const parsePermissionCatalogResponse = (
  value: unknown
): IPermissionCatalogItem[] => {
  return permissionCatalog.parse(value).map(resource => ({
    id: resource.id,
    code: resource.code,
    parent_id: resource.parent_id,
    title: resource.title,
    description: resource.description,
    sort_order: resource.sort_order,
    is_active: resource.is_active,
    permissions: resource.permissions.map(permission => ({
      id: permission.id,
      resource_id: permission.resource_id,
      action: permission.action,
      description: permission.description
    }))
  }));
};
