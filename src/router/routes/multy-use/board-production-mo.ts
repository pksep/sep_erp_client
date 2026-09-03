import { RouteRecordRaw } from 'vue-router';
import { PRODUCTION_BOARD_METALWORKING_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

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
    permission: PRODUCTION_BOARD_METALWORKING_VIEW_PERMISSION
  }
};

export default boardProductionMORoute;
