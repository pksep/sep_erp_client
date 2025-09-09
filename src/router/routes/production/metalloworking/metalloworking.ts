import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import getMultyRoute from '@/router/utils/getMultyRoute';
import Metalloworking from '@/views/Metalloworking/Metalloworking.vue';
import { RouteRecordRaw } from 'vue-router';

const metalloworkingChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'metalloworking',
    component: Metalloworking
  },
  getMultyRoute(
    operationMetallRoute,
    'production-metalloworking-operation-assembly'
  )
];

const metalloworkingProductionRoute: RouteRecordRaw = {
  path: 'metalloworking',
  children: metalloworkingChildren,
  meta: { title: 'Металлообработка' }
};

export default metalloworkingProductionRoute;
