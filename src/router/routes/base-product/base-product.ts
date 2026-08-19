import cbedRoute from '@/router/routes/base-product/cbed/cbed';
import detalRoute from '@/router/routes/base-product/detal/detal';
import productRoute from '@/router/routes/base-product/product/product';
import { BASE_PRODUCTS_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import { RouteRecordRaw } from 'vue-router';

const baseProductChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'baseproduct',
    component: () => import('@/views/Product/BaseProducts.vue'),
    meta: {
      permission: BASE_PRODUCTS_VIEW_POLICY
    },
    props: route => ({
      // Фильтр изделий по отметке
      productAttention: route.query.productAttention,
      // Сортировка изделий по дате
      productDate: route.query.productDate,
      // Фильтр изделий "показать мои"
      productOwn: route.query.productOwn,
      // Фильтр снятых с производства
      productDiscontinued: route.query.productDiscontinued,
      // Поиск по изделиям
      productQ: route.query.productQ,
      // Поиск по сборочным единицам
      cbedQ: route.query.cbedQ,
      // Поиск по деталям
      detalQ: route.query.detalQ
    })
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
