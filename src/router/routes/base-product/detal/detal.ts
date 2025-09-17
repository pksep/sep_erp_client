import AddDetal from '@/views/Detal/AddDetal.vue';
import EditDetal from '@/views/Detal/EditDetal.vue';
import { RouteRecordRaw } from 'vue-router';

const detalChildren: RouteRecordRaw[] = [
  {
    path: 'edit/:copy/:id',
    name: 'detal-edit',
    component: EditDetal,
    props: true,
    meta: { title: 'Редактирование детали' }
  },

  {
    path: 'add',
    name: 'detal-add',
    component: AddDetal,
    meta: { title: 'Создание детали' }
  }
];

const detalRoute: RouteRecordRaw = {
  path: 'detal',
  children: detalChildren
};

export default detalRoute;
