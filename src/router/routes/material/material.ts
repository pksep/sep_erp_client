import { RouteRecordRaw } from 'vue-router';

const materialChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'basematerial',
    component: () => import('@/views/Materials/BaseMaterial.vue'),
    meta: {
      permission: { resource: 'catalog.materials', action: 'view' }
    },
    props: route => ({
      // Выбранный раздел материалов
      materialInstans: route.query.materialInstans,
      // Фильтр по отметке
      materialAttention: route.query.materialAttention,
      // Сортировка по дате
      materialDate: route.query.materialDate,
      // Фильтр "показать мои"
      materialOwn: route.query.materialOwn,
      // Поиск по типам
      materialTypeQ: route.query.materialTypeQ,
      // Поиск по подтипам
      materialSubTypeQ: route.query.materialSubTypeQ,
      // Поиск по материалам
      materialQ: route.query.materialQ
    })
  },

  {
    path: 'add',
    name: 'material-add',
    component: () => import('@/views/Materials/BaseMaterialAdd.vue'),
    meta: {
      title: 'Создание материала',
      permission: { resource: 'catalog.materials', action: 'create' }
    },
    props: true
  },

  {
    path: 'edit/:copy/:id',
    name: 'material-edit',
    component: () => import('@/views/Materials/BaseMaterialEdit.vue'),
    meta: {
      title: 'Редактирование материала',
      permission: { resource: 'catalog.materials', action: 'update' }
    },
    props: true
  }
];

const materialRoute: RouteRecordRaw = {
  path: '/basematerials',
  children: materialChildren,
  meta: { title: 'База Материалов' }
};

export default materialRoute;
