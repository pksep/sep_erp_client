import { createCrmRoutes } from '@pksep/crm-client';
import type { RouteRecordRaw } from 'vue-router';
import { usePermissionsStore } from '@/stores/permissions';

/** CRM остаётся внутри существующего layout, авторизации и проверки прав ERP. */
const crmRoutes: RouteRecordRaw[] = createCrmRoutes({
  beforeEnter: (): boolean => usePermissionsStore().can('general.crm', 'view')
}).map(route => ({
  ...route,
  component: () => import('@/views/CRM/CrmHost.vue'),
  meta: {
    ...route.meta,
    permission: { resource: 'general.crm', action: 'view' }
  }
}));

export default crmRoutes;
