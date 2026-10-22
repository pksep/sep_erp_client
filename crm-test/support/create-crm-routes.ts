import type { NavigationGuard, RouteRecordRaw } from 'vue-router';
import crmRoutes from '@/router/routes/crm/crm';
import CrmWorkspace from '@/views/CRM/components/CrmWorkspace.vue';
import type { CrmWorkspaceHost } from '@/views/CRM/interface/crm-workspace';

/** Проверяет реальные дочерние маршруты, заменяя только выбор справочников тестовыми ответами. */
export function createCrmRoutes(options: {
  host: CrmWorkspaceHost;
  beforeEnter?: NavigationGuard;
}): RouteRecordRaw[] {
  return crmRoutes.map(
    (route): RouteRecordRaw => ({
      path: route.path,
      name: route.name,
      redirect: route.redirect,
      meta: route.meta,
      children: route.children ?? [],
      component: CrmWorkspace,
      props: { host: options.host },
      beforeEnter: options.beforeEnter ?? ((): boolean => true)
    })
  );
}
