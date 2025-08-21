import TaskByTOperation from '@/views/Production/ProductionTask/TaskByTOperation.vue';
import { RouteRecordRaw } from 'vue-router';

const taskByToperationRoute: RouteRecordRaw = {
  path: 'task-by-toperation',
  component: TaskByTOperation,
  meta: {
    title: 'Производственные задания по операции'
  }
};

export default taskByToperationRoute;
