import { $tt } from '@/utils/translate';
import { RouteRecordRaw } from 'vue-router';

const rackChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'racks',
    component: () => import('@/views/Sclad/Racks/Rack.vue'),
    meta: {
      permission: { resource: 'warehouse.racks', action: 'view' }
    },
    props: route => ({
      q: route.query.q
    })
  },

  {
    path: 'create',
    name: 'rack-create',
    component: () => import('@/views/Sclad/Racks/CreateRack.vue'),
    meta: {
      title: $tt('views.racks.createTitle'),
      permission: { resource: 'warehouse.racks', action: 'create' }
    }
  },

  {
    path: 'edit/:id',
    name: 'rack-edit',
    component: () => import('@/views/Sclad/Racks/EditRack.vue'),
    meta: {
      title: $tt('views.racks.editTitle'),
      permission: { resource: 'warehouse.racks', action: 'update' }
    }
  }
];

const rackRoute: RouteRecordRaw = {
  path: 'racks',
  children: rackChildren,
  meta: {
    title: 'Стеллаж',
    permission: { resource: 'warehouse.racks', action: 'view' }
  }
};

export default rackRoute;
