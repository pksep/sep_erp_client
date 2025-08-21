import BaseInventary from '@/views/Inventary/BaseInventary.vue';
import BaseInventaryAdd from '@/views/Inventary/BaseInventaryAdd.vue';
import BaseInventaryEdit from '@/views/Inventary/BaseInventaryEdit.vue';
import { RouteRecordRaw } from 'vue-router';

const inventaryChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'inventary',
    component: BaseInventary,
    meta: { title: 'База техники и инвентаря' }
  },

  {
    path: 'edit/:copy/:id',
    name: 'inventary-edit',
    component: BaseInventaryEdit,
    props: true,
    meta: { parent: '/inventary', title: 'Редактирование техники и инвентаря' }
  },

  {
    path: 'create/',
    name: 'inventary-create',
    component: BaseInventaryAdd,
    meta: { parent: '/inventary', title: 'Создание техники и инвентаря' }
  }
];

const inventaryRoute: RouteRecordRaw = {
  path: '/inventary',
  children: inventaryChildren
};

export default inventaryRoute;
