import CreateProduct from '@/views/Product/CreateProduct.vue';
import EditProduct from '@/views/Product/EditProduct.vue';
import { RouteRecordRaw } from 'vue-router';

const productChildren: RouteRecordRaw[] = [
  {
    path: 'edit/:copy/:id',
    name: 'product-edit',
    component: EditProduct,
    meta: { title: 'Редактирование изделия' }
  },

  {
    path: 'add',
    name: 'product-add',
    component: CreateProduct,
    meta: { title: 'Создание изделия' }
  }
];

const productRoute: RouteRecordRaw = {
  path: 'product',
  children: productChildren
};
export default productRoute;
