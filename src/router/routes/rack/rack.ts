import { $tt } from '@/utils/translate';
import CreateRack from '@/views/Sclad/Racks/CreateRack.vue';
import EditRack from '@/views/Sclad/Racks/EditRack.vue';
import Rack from '@/views/Sclad/Racks/Rack.vue';
import { RouteRecordRaw } from 'vue-router';

const rackChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'racks',
    component: Rack,
    meta: { title: 'Стеллаж' }
  },

  {
    path: 'create',
    name: 'rack-create',
    component: CreateRack,
    meta: { title: $tt('views.racks.createTitle') }
  },

  {
    path: 'edit/:id',
    name: 'rack-edit',
    component: EditRack,
    meta: { title: $tt('views.racks.editTitle') }
  }
];

const rackRoute: RouteRecordRaw = {
  path: 'racks',
  children: rackChildren
};

export default rackRoute;
