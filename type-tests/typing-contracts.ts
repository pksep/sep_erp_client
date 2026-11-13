import {
  parsePermissionCatalogResponse,
  parseRolePermissionsResponse,
  parseUserPermissionsResponse
} from '@/api/extensions/authorization-response';
import { getWorkpieceCharacteristicsPayload } from '@/layouts/extensions/detal-payload';
import { parseOnlineBoardFilters } from '@/views/OnlineBoard/query';

declare const response: unknown;

const permissions = parseUserPermissionsResponse(response);
const role = parseRolePermissionsResponse(response);
const catalog = parsePermissionCatalogResponse(response);
const workpiece = getWorkpieceCharacteristicsPayload([
  { key: 'length', znach: '1,25' }
]);

// @ts-expect-error Parsed responses must not widen back to any.
const roleId: string = permissions.roleId;
// @ts-expect-error Permissions keep the action union after runtime validation.
permissions.permissions[0].action = 'delete-everything';
// @ts-expect-error Role versions are numeric, not arbitrary API values.
role.permissionsVersion = '7';
// @ts-expect-error Nested catalog permissions retain their field types.
catalog[0].permissions[0].resource_id = '3';
// @ts-expect-error Nested workpiece fields cannot be overwritten as numbers.
workpiece.dxl = 2;
// @ts-expect-error Workpiece payload only accepts canonical keys.
getWorkpieceCharacteristicsPayload([{ key: 'unexpected', znach: 1 }]);
// @ts-expect-error Query IDs enter as URL strings, not model IDs.
parseOnlineBoardFilters({ ordersIds: 5 });

void roleId;
