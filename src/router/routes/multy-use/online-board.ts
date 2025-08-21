import { RouteRecordRaw } from 'vue-router';

const onlineBoardRoute: RouteRecordRaw = {
  path: 'online-board/:userIdByProductionTask?',
  component: () => import('@/views/OnlineBoard/OnlineBoard'),
  props: true,
  meta: { title: 'Онлайн табло' }
};

export default onlineBoardRoute;
