import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';

/** Разрешает открыть общую базу при доступе хотя бы к одному виду продукции. */
export const BASE_PRODUCTS_VIEW_POLICY = {
  anyOf: [
    { resource: 'catalog.products', action: 'view' },
    { resource: 'catalog.cbeds', action: 'view' },
    { resource: 'catalog.detals', action: 'view' }
  ]
} as const satisfies TPermissionPolicy;
