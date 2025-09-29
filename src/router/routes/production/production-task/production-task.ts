import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import getMultyRoute from '@/router/utils/getMultyRoute';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import ProductionTask from '@/views/Production/ProductionTask/ProductionTask.vue';
import TaskByUser from '@/views/Production/ProductionTask/TaskByUser.vue';
import TaskByEquipment from '@/views/Production/ProductionTask/TaskByEquipment.vue';
import { RouteRecordRaw } from 'vue-router';

const productionTaskChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'production-task',
    component: ProductionTask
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

  {
    path: 'task-by-equipment/:taskId/:equipmentId',
    name: 'task-by-equipment',
    component: TaskByEquipment,
    props: true,
    meta: { title: 'Производственное задание для оборудованию' }
  },

  getMultyRoute(taskByToperationRoute, 'production-task-by-toperation')
];

const productionTaskRoute: RouteRecordRaw = {
  path: 'production-task',
  children: productionTaskChildren,
  meta: { title: 'Производственные задания' }
};

export default productionTaskRoute;
