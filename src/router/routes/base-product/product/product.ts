import { RouteRecordRaw } from 'vue-router';

const productChildren: RouteRecordRaw[] = [
  {
    path: 'edit/:copy/:id',
    name: 'product-edit',
    component: () => import('@/views/Product/EditProduct.vue'),
    meta: {
      title: 'Редактирование изделия',
      permission: { resource: 'catalog.products', action: 'update' }
    }
  },

  {
    path: 'add',
    name: 'product-add',
    component: () => import('@/views/Product/CreateProduct.vue'),
    meta: {
      title: 'Создание изделия',
      permission: { resource: 'catalog.products', action: 'create' }
    }
  }
];

const productRoute: RouteRecordRaw = {
  path: 'product',
  children: productChildren
};
export default productRoute;
