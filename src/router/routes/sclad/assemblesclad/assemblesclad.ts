import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { $tt } from '@/utils/translate';
import AssemblySclad from '@/views/Sclad/AssemblySclad/AssemblySclad.vue';
import { RouteRecordRaw } from 'vue-router';

const assemblescladChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'assemblysclad',
    component: AssemblySclad,
    meta: { parent: '/sclad', title: $tt('views.assemblySclad.title') }
  },

  getMultyRoute(operationAssemblyRoute, 'assemblysclad-operation-assembly')
];

const assemblescladRoute: RouteRecordRaw = {
  path: 'assemblesclad',
  children: assemblescladChildren
};

export default assemblescladRoute;
