import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import getMultyRoute from '@/router/utils/getMultyRoute';
import ProductionTask from '@/views/Production/ProductionTask/ProductionTask.vue';
import { RouteRecordRaw } from 'vue-router';

const productionTaskChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'production-task',
    component: ProductionTask,
    meta: { title: 'Производственные задания' }
  },

  getMultyRoute(taskByToperationRoute, 'production-task-by-toperation')
];

const productionTaskRoute: RouteRecordRaw = {
  path: 'production-task',
  children: productionTaskChildren
};

export default productionTaskRoute;
