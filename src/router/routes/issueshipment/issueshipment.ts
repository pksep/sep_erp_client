import { RouteRecordRaw } from 'vue-router';

const issueshipmentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'issueshipment',
    component: () => import('@/views/IssueShipment/IssueShipment.vue'),
    props: route => ({
      q: route.query.q,
      rangeStart: route.query.rangeStart,
      rangeEnd: route.query.rangeEnd,
      buyerId: route.query.buyerId,
      status: route.query.status
    })
  },

  {
    path: 'add/:edit/:parent/:id/',
    name: 'issueshipment-add-order',
    component: () => import('@/views/IssueShipment/AddOrder.vue'),
    props: true,
    meta: { parent: '/issueshipment', title: 'Создание заказа' }
  },

  {
    path: 'edit/:edit/:parent/:id/',
    name: 'issueshipment-edit-order',
    component: () => import('@/views/IssueShipment/AddOrder.vue'),
    props: true,
    meta: { title: 'Редактирование заказа' }
  }
];

const issueshipmentRoute: RouteRecordRaw = {
  path: '/issueshipment',
  children: issueshipmentChildren,
  meta: {
    title: 'Задачи на отгрузку'
  }
};

export default issueshipmentRoute;
