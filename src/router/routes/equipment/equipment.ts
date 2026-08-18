import { RouteRecordRaw } from 'vue-router';

const equipmentChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'baseequipment',
    component: () => import('@/views/Equipment/BaseEquipment.vue'),
    meta: {
      permission: { resource: 'catalog.equipment', action: 'view' }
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
      permission: { resource: 'catalog.equipment', action: 'update' }
    },
    props: true
  },

  {
    path: 'add',
    name: 'equipment-add',
    component: () => import('@/views/Equipment/BaseEquipmentAdd.vue'),
    meta: {
      title: 'Создание оборудования',
      permission: { resource: 'catalog.equipment', action: 'create' }
    }
  }
];

const equipmentRoute: RouteRecordRaw = {
  path: '/baseequipments',
  children: equipmentChildren,
  meta: { title: 'База оборудования' }
};

export default equipmentRoute;
