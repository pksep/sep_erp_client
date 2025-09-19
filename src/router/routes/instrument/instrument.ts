import BaseInstrumentAdd from '@/views/Instrument/BaseInstrumentAdd.vue';
import BaseInstrumentEdit from '@/views/Instrument/BaseInstrumentEdit.vue';
import BaseTools from '@/views/Instrument/BaseTools.vue';
import { RouteRecordRaw } from 'vue-router';

const instrumentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'basetools',
    component: BaseTools
  },

  {
    path: 'edit/:copy/:id',
    name: 'instrument-edit',
    component: BaseInstrumentEdit,
    props: true,
    meta: { title: 'Редактирование инструмента и оснастки' }
  },

  {
    path: 'add',
    name: 'instrument-add',
    component: BaseInstrumentAdd,
    props: true,
    meta: { title: 'Создание инструмента и оснастки' }
  }
];

const instrumentRoute: RouteRecordRaw = {
  path: '/basetools',
  children: instrumentChildren,
  meta: { title: 'База инструмента и оснастки' }
};

export default instrumentRoute;
