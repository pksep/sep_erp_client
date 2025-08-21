import cbedRoute from '@/router/routes/base-detal/cbed/cbed';
import detalRoute from '@/router/routes/base-detal/detal/detal';
import productRoute from '@/router/routes/base-detal/product/product';
import BaseDetals from '@/views/Detal/BaseDetals.vue';
import { RouteRecordRaw } from 'vue-router';

const baseDetalChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'basedetals',
    component: BaseDetals,
    meta: { title: 'База деталей' }
  },

  productRoute,

  cbedRoute,

  detalRoute
];

const baseDetalRoute: RouteRecordRaw = {
  path: '/basedetals',
  children: baseDetalChildren
};

export default baseDetalRoute;
