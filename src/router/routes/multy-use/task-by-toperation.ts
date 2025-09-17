import TaskByTOperation from '@/views/Production/ProductionTask/TaskByTOperation.vue';
import { RouteRecordRaw } from 'vue-router';

const taskByToperationRoute: RouteRecordRaw = {
  path: 'task-by-toperation',
  component: TaskByTOperation,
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
