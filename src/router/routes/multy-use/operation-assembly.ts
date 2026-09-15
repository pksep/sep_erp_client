import { RouteRecordRaw } from 'vue-router';

const operationAssemblyRoute: RouteRecordRaw = {
  path: 'assembly/operation-assemble/:operationId/:operationName',
  component: () => import('@/views/Assembly/OperationAssemble.vue'),
  props: route => ({
    ...route.params,
    q: route.query.q,
    status: route.query.status,
    parentIds: route.query.parentIds,
    ordersIds: route.query.ordersIds,
    orderType: route.query.orderType
  }),
  meta: {
    title: 'Операции сборки',
    permission: { resource: 'production.operation-assembly', action: 'view' }
  }
};

export default operationAssemblyRoute;
