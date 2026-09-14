import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';

const assembleChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'assembly',
    component: () => import('@/views/Assembly/Assembly.vue'),
    meta: {
      permission: { resource: 'production.assembly', action: 'view' }
    }
  },
  getMultyRoute(
    operationAssemblyRoute,
    'production-assembly-operation-assembly'
  )
];

const assembleProductionRoute: RouteRecordRaw = {
  path: 'assembly',
  children: assembleChildren,
  meta: {
    title: 'Сборка',
    permission: { resource: 'production.assembly', action: 'view' }
  }
};

export default assembleProductionRoute;
