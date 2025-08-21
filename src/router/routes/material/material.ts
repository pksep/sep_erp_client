import BaseMaterial from '@/views/Materials/BaseMaterial.vue';
import BaseMaterialAdd from '@/views/Materials/BaseMaterialAdd.vue';
import BaseMaterialEdit from '@/views/Materials/BaseMaterialEdit.vue';
import { RouteRecordRaw } from 'vue-router';

const materialChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'basematerial',
    component: BaseMaterial,
    meta: { title: 'База Материалов' }
  },

  {
    path: 'add',
    name: 'material-add',
    component: BaseMaterialAdd,
    props: true,
    meta: { title: 'Создание материала' }
  },

  {
    path: 'edit/:copy/:id',
    name: 'material-edit',
    component: BaseMaterialEdit,
    props: true,
    meta: { title: 'Редактирование материала' }
  }
];

const materialRoute: RouteRecordRaw = {
  path: '/basematerial',
  children: materialChildren
};

export default materialRoute;
