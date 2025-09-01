import OperationMetall from '@/views/Metalloworking/OperationMetall.vue';
import { RouteRecordRaw } from 'vue-router';

const operationMetallRoute: RouteRecordRaw = {
  path: 'metalloworking/operation-metall/:operationId/:operationName',
  name: 'operation-metall',
  component: OperationMetall,
  props: true,
  meta: {
    title: 'Операции металлообработки'
  }
};

export default operationMetallRoute;
