import { RouteRecordRaw } from 'vue-router';

const boardProductionMORoute: RouteRecordRaw = {
  path: 'board-production-mo',
  component: () => import('@/views/OnlineBoard/OnlineBoardProductionMO.vue'),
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
    title: 'Онлайн табло для МО по ПЗ Сборки',
    permission: { resource: 'production.board-metalworking', action: 'view' }
  }
};

export default boardProductionMORoute;
