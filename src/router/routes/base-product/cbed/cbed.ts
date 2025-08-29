import CreateCbed from '@/views/Cbed/CreateCbed.vue';
import EditCbed from '@/views/Cbed/EditCbed.vue';
import { RouteRecordRaw } from 'vue-router';

const cbedChildren: RouteRecordRaw[] = [
  {
    path: '/cbed/edit/:copy/:id',
    name: 'cbed-edit',
    component: EditCbed,
    meta: { parent: '/baseproduct', title: 'Редактирование сборочной единицы' }
  },

  {
    path: 'add',
    name: 'cbed-add',
    component: CreateCbed,
    meta: { parent: '/baseproduct', title: 'Создание сборочной единицы' }
  }
];

const cbedRoute: RouteRecordRaw = {
  path: 'cbed',
  children: cbedChildren
};

export default cbedRoute;
