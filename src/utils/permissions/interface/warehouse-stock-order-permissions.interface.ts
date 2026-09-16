import type { IPermissionRequirement } from '@/stores/interfaces/permissions/interface';

/** Разрешения, применяемые к просмотру и редактированию заказа склада. */
export interface IWarehouseStockOrderPermissions {
  readonly view: IPermissionRequirement;
  readonly update: IPermissionRequirement;
  readonly archive: IPermissionRequirement;
}
