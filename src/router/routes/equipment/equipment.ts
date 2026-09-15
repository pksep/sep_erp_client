import { RouteRecordRaw } from 'vue-router';
import { CATALOG_EQUIPMENT_PERMISSIONS } from '@/utils/permissions/permission-policies';

const equipmentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'baseequipment',
    component: () => import('@/views/Equipment/BaseEquipment.vue'),
    meta: {
      permission: CATALOG_EQUIPMENT_PERMISSIONS.view
    },
    props: route => ({
      // Фильтр по отметке
      equipmentAttention: route.query.equipmentAttention,
      // Сортировка по дате
      equipmentDate: route.query.equipmentDate,
      // Фильтр "показать мои"
      equipmentOwn: route.query.equipmentOwn
    })
  },

  {
    path: 'edit/:copy/:id',
    name: 'equipment-edit',
    component: () => import('@/views/Equipment/BaseEquipmentEdit.vue'),
    meta: {
      title: 'Редактирование оборудования',
      permission: CATALOG_EQUIPMENT_PERMISSIONS.view
    },
    props: true
  },

  {
    path: 'add',
    name: 'equipment-add',
    component: () => import('@/views/Equipment/BaseEquipmentAdd.vue'),
    meta: {
      title: 'Создание оборудования',
      permission: CATALOG_EQUIPMENT_PERMISSIONS.view
    }
  }
];

const equipmentRoute: RouteRecordRaw = {
  path: '/baseequipments',
  children: equipmentChildren,
  meta: { title: 'База оборудования' }
};

export default equipmentRoute;
