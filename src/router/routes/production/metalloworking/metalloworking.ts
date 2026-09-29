import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';

const metalloworkingChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'metalloworking',
    component: () => import('@/views/Metalloworking/Metalloworking.vue'),
    meta: {
      permission: { resource: 'production.metalworking', action: 'view' }
    },
    props: route => ({
      q: route.query.q,
      parentIds: route.query.parentIds,
      ordersIds: route.query.ordersIds,
      orderType: route.query.orderType,
      userId: route.query.userId
    })
  },
  getMultyRoute(
    operationMetallRoute,
    'production-metalloworking-operation-assembly'
  )
];

const metalloworkingProductionRoute: RouteRecordRaw = {
  path: 'metalloworking',
  children: metalloworkingChildren,
  meta: {
    title: 'Металлообработка',
    permission: { resource: 'production.metalworking', action: 'view' }
  }
};

export default metalloworkingProductionRoute;
