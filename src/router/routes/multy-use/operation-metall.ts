import { RouteRecordRaw } from 'vue-router';

const operationMetallRoute: RouteRecordRaw = {
  path: 'metalloworking/operation-metall/:operationId/:operationName',
  name: 'operation-metall',
  component: () => import('@/views/Metalloworking/OperationMetall.vue'),
  props: route => ({
    ...route.params,
    q: route.query.q,
    status: route.query.status,
    parentIds: route.query.parentIds,
    ordersIds: route.query.ordersIds,
    orderType: route.query.orderType
  }),
  meta: {
    title: 'Операции металлообработки',
    permission: {
      resource: 'production.operation-metalworking',
      action: 'view'
    }
  }
};

export default operationMetallRoute;
