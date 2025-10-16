import OnlineBoardProductionMO from '@/views/OnlineBoard/OnlineBoardProductionMO.vue';
import { RouteRecordRaw } from 'vue-router';

const boardProductionMORoute: RouteRecordRaw = {
  path: 'board-production-mo',
  component: OnlineBoardProductionMO,
  props: route => ({
    userIdByProductionTask: route.query.userIdByProductionTask,
    orderType: route.query.orderType
  }),
  meta: { title: 'Онлайн табло по для МО по ПЗ Сборки' }
};

export default boardProductionMORoute;
