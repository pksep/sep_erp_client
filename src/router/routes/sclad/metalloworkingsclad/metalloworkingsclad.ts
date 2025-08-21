import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import getMultyRoute from '@/router/utils/getMultyRoute';
import MetalloworkingSclad from '@/views/Sclad/MetalloworkingSclad/MetalloworkingSclad.vue';
import { RouteRecordRaw } from 'vue-router';

const metalloworkinscladChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'metalloworkingsclad',
    component: MetalloworkingSclad,
    meta: { title: 'Заказ склада на металлообработку' }
  },

  getMultyRoute(operationMetallRoute, 'metalloworkingsclad-operation-metall')
];

const metalloworkingscladRoute: RouteRecordRaw = {
  path: 'metalloworkingsclad',
  children: metalloworkinscladChildren
};

export default metalloworkingscladRoute;
