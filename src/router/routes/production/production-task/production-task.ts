import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import getMultyRoute from '@/router/utils/getMultyRoute';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import ProductionTask from '@/views/Production/ProductionTask/ProductionTask.vue';
import TaskByUser from '@/views/Production/ProductionTask/TaskByUser.vue';
import { RouteRecordRaw } from 'vue-router';

const productionTaskChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'production-task',
    component: ProductionTask,
    meta: { title: 'Производственные задания' }
  },

  {
    path: 'create-production-task/:productionType',
    name: 'create-production-task',
    component: CreateProductionTask,
    meta: { title: 'Создание производственного задания' }
  },

  {
    path: 'task-by-user/:taskId/:userId',
    name: 'task-by-user',
    component: TaskByUser,
    props: true,
    meta: { title: 'Производственное задание для пользователя' }
  },

  getMultyRoute(taskByToperationRoute, 'production-task-by-toperation')
];

const productionTaskRoute: RouteRecordRaw = {
  path: 'production-task',
  children: productionTaskChildren
};

export default productionTaskRoute;
