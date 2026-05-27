import { RouteRecordRaw } from 'vue-router';

const inventaryChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'inventary',
    component: () => import('@/views/Inventary/BaseInventary.vue'),
    props: route => ({
      // Фильтр по отметке
      inventaryAttention: route.query.inventaryAttention,
      // Сортировка по дате
      inventaryDate: route.query.inventaryDate,
      // Фильтр "показать мои"
      inventaryOwn: route.query.inventaryOwn,
      // Поиск по типам
      inventaryTypeQ: route.query.inventaryTypeQ,
      // Поиск по подтипам
      inventarySubTypeQ: route.query.inventarySubTypeQ,
      // Поиск по технике и инвентарю
      inventaryQ: route.query.inventaryQ
    })
  },

  {
    path: 'edit/:copy/:id',
    name: 'inventary-edit',
    component: () => import('@/views/Inventary/BaseInventaryEdit.vue'),
    props: true,
    meta: { parent: '/inventary', title: 'Редактирование техники и инвентаря' }
  },

  {
    path: 'create/',
    name: 'inventary-create',
    component: () => import('@/views/Inventary/BaseInventaryAdd.vue'),
    meta: { parent: '/inventary', title: 'Создание техники и инвентаря' }
  }
];

const inventaryRoute: RouteRecordRaw = {
  path: '/inventary',
  children: inventaryChildren,
  meta: { title: 'База техники и инвентаря' }
};

export default inventaryRoute;
