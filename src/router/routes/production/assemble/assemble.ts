import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';
import getMultyRoute from '@/router/utils/getMultyRoute';
import Assembly from '@/views/Assembly/Assembly.vue';
import { RouteRecordRaw } from 'vue-router';

const assembleChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'assembly',
    component: Assembly
  },
  getMultyRoute(
    operationAssemblyRoute,
    'production-assembly-operation-assembly'
  )
];

const assembleProductionRoute: RouteRecordRaw = {
  path: 'assembly',
  children: assembleChildren,
  meta: { title: 'Сборка' }
};

export default assembleProductionRoute;
