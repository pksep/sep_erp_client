import { RouteRecordRaw } from 'vue-router';

const taskByToperationRoute: RouteRecordRaw = {
  path: 'task-by-toperation',
  component: () =>
    import('@/views/Production/ProductionTask/TaskByTOperation.vue'),
  meta: {
    title: 'Производственные задания по операции'
  },
  props: route => ({
    productionOperationType: route.query.productionOperationType,
    tOperationId: route.query.tOperationId,
    productionTaskIds: route.query.productionTaskIds
  })
};

export default taskByToperationRoute;
