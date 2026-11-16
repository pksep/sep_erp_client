import { RouteRecordRaw } from 'vue-router';
import { PRODUCTION_ONLINE_BOARD_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

const onlineBoardRoute: RouteRecordRaw = {
  path: 'online-board/',
  component: () => import('@/views/OnlineBoard/OnlineBoard'),
  props: route => ({
    q: route.query.q,
    assemblyType: route.query.assemblyType,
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
    permission: PRODUCTION_ONLINE_BOARD_VIEW_PERMISSION
  }
};

export default onlineBoardRoute;
