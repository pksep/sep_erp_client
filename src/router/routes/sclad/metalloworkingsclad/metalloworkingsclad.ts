import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';

const metalloworkinscladChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'metalloworkingsclad',
    component: () =>
      import('@/views/Sclad/MetalloworkingSclad/MetalloworkingSclad.vue'),
    meta: {
      permission: { resource: 'warehouse.metalworking-orders', action: 'view' }
    },
    props: route => ({
      q: route.query.q,
      parentIds: route.query.parentIds,
      ordersIds: route.query.ordersIds,
      orderType: route.query.orderType,
      userId: route.query.userId,
      isDiscontinued: route.query.isDiscontinued,
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
    })
  },

  getMultyRoute(operationMetallRoute, 'metalloworkingsclad-operation-metall')
];

const metalloworkingscladRoute: RouteRecordRaw = {
  path: 'metalloworkingsclad',
  children: metalloworkinscladChildren,
  meta: {
    title: 'Заказ склада на металлообработку',
    permission: { resource: 'warehouse.metalworking-orders', action: 'view' }
  }
};

export default metalloworkingscladRoute;
