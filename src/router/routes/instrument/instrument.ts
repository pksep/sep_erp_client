import { RouteRecordRaw } from 'vue-router';

const instrumentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'basetools',
    component: () => import('@/views/Instrument/BaseTools.vue'),
    meta: {
      permission: { resource: 'catalog.tools', action: 'view' }
    },
    props: route => ({
      // Выбранный раздел инструмента
      toolsInstance: route.query.toolsInstance,
      // Фильтр по отметке
      toolsAttention: route.query.toolsAttention,
      // Сортировка по дате
      toolsDate: route.query.toolsDate,
      // Фильтр "показать мои"
      toolsOwn: route.query.toolsOwn,
      // Поиск по типам
      toolsTypeQ: route.query.toolsTypeQ,
      // Поиск по подтипам
      toolsSubTypeQ: route.query.toolsSubTypeQ,
      // Поиск по инструменту
      toolsQ: route.query.toolsQ
    })
  },

  {
    path: 'edit/:copy/:id',
    name: 'instrument-edit',
    component: () => import('@/views/Instrument/BaseInstrumentEdit.vue'),
    meta: {
      title: 'Редактирование инструмента и оснастки',
      permission: { resource: 'catalog.tools', action: 'update' }
    },
    props: true
  },

  {
    path: 'add',
    name: 'instrument-add',
    component: () => import('@/views/Instrument/BaseInstrumentAdd.vue'),
    meta: {
      title: 'Создание инструмента и оснастки',
      permission: { resource: 'catalog.tools', action: 'create' }
    },
    props: true
  }
];

const instrumentRoute: RouteRecordRaw = {
  path: '/basetools',
  children: instrumentChildren,
  meta: { title: 'База инструмента и оснастки' }
};

export default instrumentRoute;
