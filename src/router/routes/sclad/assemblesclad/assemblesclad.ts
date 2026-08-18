import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { $tt } from '@/utils/translate';
import { RouteRecordRaw } from 'vue-router';

const assemblescladChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'assemblysclad',
    component: () => import('@/views/Sclad/AssemblySclad/AssemblySclad.vue'),
    meta: {
      permission: { resource: 'warehouse.assembly-orders', action: 'view' }
    },
    props: route => ({
      q: route.query.q,
      parentIds: route.query.parentIds,
      ordersIds: route.query.ordersIds,
      orderType: route.query.orderType,
      sortType: route.query.sortType,
      userId: route.query.userId,
      isDiscontinued: route.query.isDiscontinued,
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
    })
  },

  {
    ...getMultyRoute(
      operationAssemblyRoute,
      'assemblysclad-operation-assembly'
    ),
    meta: {
      ...operationAssemblyRoute.meta,
      permission: { resource: 'warehouse.assembly-orders', action: 'view' }
    }
  }
];

const assemblescladRoute: RouteRecordRaw = {
  path: 'assemblesclad',
  children: assemblescladChildren,
  meta: {
    title: $tt('views.assemblySclad.title'),
    permission: { resource: 'warehouse.assembly-orders', action: 'view' }
  }
};

export default assemblescladRoute;
