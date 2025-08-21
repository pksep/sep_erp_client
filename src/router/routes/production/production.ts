import boardProductionRoute from '@/router/routes/multy-use/board-production';
import onlineBoardRoute from '@/router/routes/multy-use/online-board';
import getMultyRoute from '@/router/utils/getMultyRoute';
import Assembly from '@/views/Assembly/Assembly.vue';
import Metalloworking from '@/views/Metalloworking/Metalloworking.vue';
import Production from '@/views/Production/Production.vue';
import ProductionTask from '@/views/Production/ProductionTask/ProductionTask.vue';
import { RouteRecordRaw } from 'vue-router';

const productionChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'production',
    component: Production,
    meta: {
      title: 'Производство'
    }
  },

  {
    path: 'assembly',
    name: 'assembly',
    component: Assembly,
    meta: { title: 'Сборка' }
  },

  {
    path: 'metalloworking',
    name: 'metalloworking',
    component: Metalloworking,
    meta: { title: 'Металлообработка' }
  },

  {
    path: 'production-task',
    name: 'production-task',
    component: ProductionTask,
    meta: { title: 'Производственные задания' }
  },

  getMultyRoute(boardProductionRoute, 'production-board-production'),

  getMultyRoute(onlineBoardRoute, 'production-online-board')
];

const productionRoute: RouteRecordRaw = {
  path: '/production',
  children: productionChildren
};

export default productionRoute;
