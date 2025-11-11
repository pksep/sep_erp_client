import cbedRoute from '@/router/routes/base-product/cbed/cbed';
import detalRoute from '@/router/routes/base-product/detal/detal';
import productRoute from '@/router/routes/base-product/product/product';
import BaseProducts from '@/views/Product/BaseProducts.vue';
import { RouteRecordRaw } from 'vue-router';

const baseProductChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'baseproduct',
    component: BaseProducts
  },

  productRoute,

  cbedRoute,

  detalRoute
];

const baseProductRoute: RouteRecordRaw = {
  path: '/baseproducts',
  children: baseProductChildren,
  meta: { title: 'База продукции' }
};

export default baseProductRoute;
