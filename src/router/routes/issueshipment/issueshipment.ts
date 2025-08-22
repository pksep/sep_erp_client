import AddOrder from '@/views/IssueShipment/AddOrder.vue';
import IssueShipment from '@/views/IssueShipment/IssueShipment.vue';
import { RouteRecordRaw } from 'vue-router';

const issueshipmentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'issueshipment',
    component: IssueShipment
  },

  {
    path: 'add',
    name: 'issueshipment-add-order',
    component: AddOrder,
    meta: { parent: '/issueshipment', title: 'Создание заказа' }
  },

  {
    path: 'edit/:edit/:parent/:id/',
    name: 'issueshipment-edit-order',
    component: AddOrder,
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
