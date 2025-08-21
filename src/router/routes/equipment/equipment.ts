import BaseEquipment from '@/views/Equipment/BaseEquipment.vue';
import BaseEquipmentAdd from '@/views/Equipment/BaseEquipmentAdd.vue';
import BaseEquipmentEdit from '@/views/Equipment/BaseEquipmentEdit.vue';
import { RouteRecordRaw } from 'vue-router';

const equipmentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'baseequipment',
    component: BaseEquipment,
    meta: { title: 'База оборудования' }
  },

  {
    path: 'edit/:copy/:id',
    name: 'equipment-edit',
    component: BaseEquipmentEdit,
    props: true,
    meta: { title: 'Редактирование оборудования' }
  },

  {
    path: 'add',
    name: 'equipment-add',
    component: BaseEquipmentAdd,
    meta: { title: 'Создание оборудования' }
  }
];

const equipmentRoute: RouteRecordRaw = {
  path: '/baseequipment',
  children: equipmentChildren
};

export default equipmentRoute;
