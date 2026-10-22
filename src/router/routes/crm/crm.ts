import type { RouteRecordRaw } from 'vue-router';
import { usePermissionsStore } from '@/stores/permissions';

/** CRM использует общий вход, каталог прав и компоненты ERP. */
const crmRoutes: RouteRecordRaw[] = [
  {
    path: '/crm',
    name: 'crm',
    component: () => import('@/views/CRM/CrmHost.vue'),
    beforeEnter: (): boolean =>
      usePermissionsStore().can('general.crm', 'view'),
    redirect: { name: 'crm-dashboard' },
    meta: {
      title: 'CRM',
      permission: { resource: 'general.crm', action: 'view' }
    },
    children: [
      {
        path: 'dashboard',
        name: 'crm-dashboard',
        component: () => import('@/views/CRM/components/CrmDashboard.vue'),
        meta: { title: 'Панель' }
      },
      {
        path: 'deals',
        name: 'crm-deals',
        component: () => import('@/views/CRM/components/CrmRecords.vue'),
        props: { kind: 'deal' },
        meta: { title: 'Сделки' }
      },
      {
        path: 'leads',
        name: 'crm-leads',
        component: () => import('@/views/CRM/components/CrmRecords.vue'),
        props: { kind: 'lead' },
        meta: { title: 'Обращения' }
      }
    ]
  }
];

export default crmRoutes;
