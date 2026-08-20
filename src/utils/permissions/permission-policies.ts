import type {
  IPermissionRequirement,
  TPermissionPolicy
} from '@/stores/interfaces/permissions/interface';

/** Разрешение на просмотр главной страницы. */
export const HOME_VIEW_PERMISSION = {
  resource: 'general.home',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешение на просмотр подробной информации о сотрудниках. */
export const EMPLOYEES_VIEW_PERMISSION = {
  resource: 'settings.employees',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешает открыть общую базу при доступе хотя бы к одному виду продукции. */
export const BASE_PRODUCTS_VIEW_POLICY = {
  anyOf: [
    { resource: 'catalog.products', action: 'view' },
    { resource: 'catalog.cbeds', action: 'view' },
    { resource: 'catalog.detals', action: 'view' }
  ]
} as const satisfies TPermissionPolicy;
