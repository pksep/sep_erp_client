import { RouteRecordRaw } from 'vue-router';

const onlineBoardRoute: RouteRecordRaw = {
  path: 'online-board/',
  component: () => import('@/views/OnlineBoard/OnlineBoard'),
  props: route => ({
    q: route.query.q,
    rangeStart: route.query.rangeStart,
    rangeEnd: route.query.rangeEnd,
    typeOperationIds: route.query.typeOperationIds,
    employeIds: route.query.employeIds,
    parentIds: route.query.parentIds,
    ordersIds: route.query.ordersIds,
    orderFilterType: route.query.orderFilterType,
    childrenByProductionTaskIds: route.query.childrenByProductionTaskIds,
    userIdByProductionTask: route.query.userIdByProductionTask,
    orderType: route.query.orderType,
    isReadnessToComplectation: route.query.isReadnessToComplectation
  }),
  meta: {
    title: 'Онлайн табло',
    permission: { resource: 'production.online-board', action: 'view' }
  }
};

export default onlineBoardRoute;
