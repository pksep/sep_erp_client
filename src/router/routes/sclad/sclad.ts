import boardProductionRoute from '@/router/routes/multy-use/board-production';
import onlineBoardRoute from '@/router/routes/multy-use/online-board';
import getMultyRoute from '@/router/utils/getMultyRoute';
import ComingToSclad from '@/views/Sclad/ComingToSclad/ComingToSclad.vue';
import ComplectKit from '@/views/Sclad/Complect/ComplectKit/ComplectKit.vue';
import ComplectMetall from '@/views/Sclad/ComplectMetall/ComplectMetall.vue';
import ConsumptionAll from '@/views/Sclad/ConsumptionAll/ConsumptionAll.vue';
import ConsumptionSclad from '@/views/Sclad/ConsumptionSclad/ConsumptionSclad.vue';
import CuttingCircle from '@/views/Sclad/CuttingCircle/CuttingCircle.vue';
import CuttingList from '@/views/Sclad/CuttingList/CuttingList.vue';
import Rack from '@/views/Sclad/Racks/Rack.vue';
import DefMatPlanAssembly from '@/views/Sclad/DefMatPlanAss/DefMatPlanAss.vue';
import ScladTrash from '@/views/Sclad/ScladTrash/ScladTrash.vue';
import { RouteRecordRaw } from 'vue-router';
import DefMatPlan from '@/views/Sclad/DefMatPlan/DefMatPlan.vue';
import { $tt } from '@/utils/translate';
import MovingOrder from '@/views/Sclad/MovingOrder/MovingOrder.vue';
import OrderToWay from '@/views/Sclad/OrderToWay/OrderToWay.vue';
import IssueToPull from '@/views/Sclad/IssueToPull/IssueToPull.vue';
import CompletCbed from '@/views/Sclad/Complect/CompletCbed/CompletCbed.vue';
import ComplectIzd from '@/views/Sclad/Complect/ComplectIzd/ComplectIzd.vue';
import OrderSuppliers from '@/views/Sclad/OrderSuppliers/OrderSuppliers.vue';
import DeficitCbed from '@/views/Sclad/DeficitCbed/DeficitCbed.vue';
import DeficitIzd from '@/views/Sclad/DeficitIzd/DeficitIzd.vue';
import DeficitMaterial from '@/views/Sclad/DeficitMaterial/DeficitMaterial.vue';
import DeficitDetal from '@/views/Sclad/DeficitDetal/DeficitDetal.vue';
import MetalloworkingSclad from '@/views/Sclad/MetalloworkingSclad/MetalloworkingSclad.vue';
import AssemblySclad from '@/views/Sclad/AssemblySclad/AssemblySclad.vue';
import Revision from '@/views/Sclad/Revision/Revision.vue';
import MovementObject from '@/views/Sclad/MovementObject/MovementObject.vue';
import Sclad from '@/views/Sclad/Sclad.vue';
import OstatolMat from '@/views/Sclad/OstatkiMat/OstatkiMat.vue';
import OstatolProdCbDet from '@/views/Sclad/OstatkPCBD/OstatkPCBD.vue';
import OrderComplit from '@/views/Sclad/OrderComplit/OrderComplit.vue';

const scaldChildren: RouteRecordRaw[] = [
  {
    path: 'scladtrash',
    name: 'scladtrash',
    component: ScladTrash,
    meta: { title: 'Склад отходов' }
  },

  {
    path: 'comingsclad',
    name: 'comingsclad',
    component: ComingToSclad,
    meta: {
      title: 'Приход на склад от поставщиков и производства'
    }
  },

  {
    path: 'consumptionsclad',
    name: 'consumptionsclad',
    component: ConsumptionSclad,
    meta: { title: 'Расход со склада' }
  },

  {
    path: 'consumptionall',
    name: 'consumptionall',
    component: ConsumptionAll,
    meta: { title: 'Расход всего' }
  },

  {
    path: 'racks',
    name: 'racks',
    component: Rack,
    meta: { title: 'Стеллаж' }
  },

  {
    path: 'cuttinglist',
    name: 'cuttinglist',
    component: CuttingList,
    meta: { title: 'Резка листа' }
  },

  {
    path: 'complectmetall',
    name: 'complectmetall',
    component: ComplectMetall,
    meta: { title: 'Комплектация металлообработки' }
  },

  {
    path: 'complect-kit/:assembly_id/:childId/:childType',
    name: 'complect-kit',
    component: ComplectKit,
    props: true,
    meta: { title: 'Скомплектованные наборы' }
  },

  {
    path: 'cuttingcircle',
    name: 'cuttingcircle',
    component: CuttingCircle,
    meta: { title: 'Резка круга профиля' }
  },

  {
    path: 'defmatplanass',
    name: 'defmatplanass',
    component: DefMatPlanAssembly,
    meta: { title: 'Дефицит на сборку' }
  },

  {
    path: 'defmatplan',
    name: 'defmatplan',
    component: DefMatPlan,
    meta: { title: 'Дефицит на металлообработку' }
  },

  {
    path: 'ostatokprod',
    name: 'ostatokprod',
    component: OstatolProdCbDet,
    meta: { title: $tt('views.ostatkiPCBD.title') }
  },

  {
    path: 'ostatolmat',
    name: 'ostatolmat',
    component: OstatolMat,
    meta: { title: 'Остаток материалов' }
  },

  {
    path: 'movingorder',
    name: 'movingorder',
    component: MovingOrder,
    meta: { title: 'Перемещение' }
  },

  {
    path: 'ordertoway',
    name: 'ordertoway',
    component: OrderToWay,
    meta: { title: 'Заказано/в пути' }
  },

  {
    path: 'issuetopull',
    name: 'issuetopull',
    component: IssueToPull,
    meta: { title: 'Склад: Задачи на отгрузку' }
  },

  {
    path: 'completcbed',
    name: 'completcbed',
    component: CompletCbed,
    meta: { title: 'Комплектация сборок на план' }
  },

  {
    path: 'complectizd',
    name: 'complectizd',
    component: ComplectIzd,
    meta: { title: 'Комплектация изделий на план' }
  },

  {
    path: 'ordersuppliers',
    name: 'ordersuppliers',
    component: OrderSuppliers,
    meta: { title: 'Заказаны у поставщиков' }
  },

  {
    path: 'deficitcbed',
    name: 'deficitcbed',
    component: DeficitCbed,
    meta: { title: 'Дефицит сборочных единиц' }
  },

  {
    path: 'deficitizd',
    name: 'deficitizd',
    component: DeficitIzd,
    meta: { title: 'Дефицит продукции' }
  },

  {
    path: 'deficitmaterial',
    name: 'deficitmaterial',
    component: DeficitMaterial,
    meta: { title: 'Дефицит материалов' }
  },

  {
    path: 'deficitdetal',
    name: 'deficitdetal',
    component: DeficitDetal,
    meta: { title: 'Дефицит деталей' }
  },

  {
    path: 'ordercomplit',
    name: 'ordercomplit',
    component: OrderComplit,
    meta: { title: 'Отгруженные заказы' }
  },

  {
    path: 'metalloworkingsclad',
    name: 'metalloworkingsclad',
    component: MetalloworkingSclad,
    meta: { title: 'Заказ склада на металлообработку' }
  },

  {
    path: 'assemblysclad',
    name: 'assemblysclad',
    component: AssemblySclad,
    meta: { parent: '/sclad', title: $tt('views.assemblySclad.title') }
  },

  {
    path: 'revision/:entityType/:entityId',
    name: 'revision',
    component: Revision,
    meta: { title: 'Ревизия' }
  },

  {
    path: 'movement-object',
    name: 'movement-object',
    component: MovementObject,
    meta: { parent: '/sclad', title: $tt('views.movement.title') }
  },

  {
    path: '',
    name: 'sclad',
    component: Sclad,
    meta: { title: 'Склад' }
  },

  getMultyRoute(boardProductionRoute, 'sclad-board-production'),
  getMultyRoute(onlineBoardRoute, 'sclad-online-board')
];

const scladRoute: RouteRecordRaw = {
  path: '/sclad',
  children: scaldChildren
};

export default scladRoute;
