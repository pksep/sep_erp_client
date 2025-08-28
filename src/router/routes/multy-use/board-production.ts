import OnlineBoardProduction from '@/views/OnlineBoard/OnlineBoardProduction.vue';
import { RouteRecordRaw } from 'vue-router';

const boardProductionRoute: RouteRecordRaw = {
  path: 'board-production',
  component: OnlineBoardProduction,
  props: route => ({
    userIdByProductionTask: route.query.userIdByProductionTask,
    orderType: route.query.orderType
  }),
  meta: { title: 'Онлайн табло по ПЗ' }
};

export default boardProductionRoute;
