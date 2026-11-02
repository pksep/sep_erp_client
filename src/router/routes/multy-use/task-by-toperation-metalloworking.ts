import { RouteRecordRaw } from 'vue-router';

const taskByToperationMetalloworkingRoute: RouteRecordRaw = {
  path: 'task-by-toperation-metalloworking',
  // Старые закладки МО открывают общий список с прежними фильтрами.
  redirect: route => ({
    path: route.path.replace(
      /task-by-toperation-metalloworking$/,
      'task-by-toperation'
    ),
    query: { ...route.query, productionOperationType: undefined },
    hash: route.hash
  }),
  meta: {
    title: 'Производственные задания по операции',
    permission: { resource: 'production.tasks', action: 'view' }
  }
};

export default taskByToperationMetalloworkingRoute;
