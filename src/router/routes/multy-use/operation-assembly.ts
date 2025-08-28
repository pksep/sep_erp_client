import OperationAssemble from '@/views/Assembly/OperationAssemble.vue';
import { RouteRecordRaw } from 'vue-router';

const operationAssemblyRoute: RouteRecordRaw = {
  path: 'assembly/operation-assemble/:operationId/:operationName',
  component: OperationAssemble,
  props: true,
  meta: {
    title: 'Операции сборки'
  }
};

export default operationAssemblyRoute;
