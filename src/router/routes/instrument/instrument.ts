import BaseInstrumentAdd from '@/views/Instrument/BaseInstrumentAdd.vue';
import BaseInstrumentEdit from '@/views/Instrument/BaseInstrumentEdit.vue';
import BaseTools from '@/views/Instrument/BaseTools.vue';
import { RouteRecordRaw } from 'vue-router';

const instrumentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'basetools',
    component: BaseTools,
    meta: { title: 'База инструмента и оснастки' }
  },

  {
    path: 'edit/:copy/:id',
    name: 'instrument-edit',
    component: BaseInstrumentEdit,
    props: true,
    meta: { title: 'Редактирование инструмента или оснастки' }
  },

  {
    path: 'add/:type',
    name: 'instrument-add',
    component: BaseInstrumentAdd,
    props: true,
    meta: { parent: '/basetools', title: 'Создание инструмента или оснастки' }
  }
];

const instrumentRoute: RouteRecordRaw = {
  path: '/basetools',
  children: instrumentChildren
};

export default instrumentRoute;
