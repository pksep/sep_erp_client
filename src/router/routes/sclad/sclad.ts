import boardProductionRoute from '@/router/routes/multy-use/board-production';
import onlineBoardRoute from '@/router/routes/multy-use/online-board';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';
import { $tt } from '@/utils/translate';
import rackRoute from '@/router/routes/rack/rack';
import metalloworkingscladRoute from '@/router/routes/sclad/metalloworkingsclad/metalloworkingsclad';
import assemblescladRoute from '@/router/routes/sclad/assemblesclad/assemblesclad';

const scaldChildren: RouteRecordRaw[] = [
  {
    path: 'scladtrash',
    name: 'scladtrash',
    component: () => import('@/views/Sclad/ScladTrash/ScladTrash.vue'),
    meta: { title: 'Склад отходов' }
  },

  {
    path: 'comingsclad',
    name: 'comingsclad',
    component: () => import('@/views/Sclad/ComingToSclad/ComingToSclad.vue'),
    meta: {
      title: 'Приход на склад от поставщиков и производства'
    },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,
      // Дата начала
      rangeStart: route.query.rangeStart,
      // Дата окончания
      rangeEnd: route.query.rangeEnd,
      // Тип прихода
      type: route.query.type
    })
  },

  {
    path: 'consumptionsclad',
    name: 'consumptionsclad',
    component: () =>
      import('@/views/Sclad/ConsumptionSclad/ConsumptionSclad.vue'),
    meta: { title: 'Расход со склада' },
    props: route => ({
      // Поисковая строка
      q: route.query.q,
      // Дата начала диапазона
      rangeStart: route.query.rangeStart,
      // Дата окончания диапазона
      rangeEnd: route.query.rangeEnd,
      // Тип расхода
      type: route.query.type
    })
  },

  {
    path: 'cuttinglist',
    name: 'cuttinglist',
    component: () => import('@/views/Sclad/CuttingList/CuttingList.vue'),
    meta: { title: 'Резка листа' },
    props: route => ({
      q: route.query.q,
      status: route.query.status,
      parentIds: route.query.parentIds,
      ordersIds: route.query.ordersIds,
      orderType: route.query.orderType
    })
  },

  {
    path: 'complectmetall',
    name: 'complectmetall',
    component: () => import('@/views/Sclad/ComplectMetall/ComplectMetall.vue'),
    meta: { title: 'Комплектация металлообработки' }
  },

  {
    path: 'complect-kit/:childId/:childType',
    name: 'complect-kit',
    component: () =>
      import('@/views/Sclad/Complect/ComplectKit/ComplectKit.vue'),
    props: route => ({
      q: route.query.q,
      userId: route.query.userId,
      sortKitCount: route.query.sortKitCount,
      orderId: route.query.orderId,
      listType: route.query.listType
    }),
    meta: { title: 'Скомплектованные наборы' }
  },

  {
    path: 'cuttingcircle',
    name: 'cuttingcircle',
    component: () => import('@/views/Sclad/CuttingCircle/CuttingCircle.vue'),
    meta: { title: 'Резка круга профиля' },
    props: route => ({
      q: route.query.q,
      status: route.query.status,
      parentIds: route.query.parentIds,
      ordersIds: route.query.ordersIds,
      orderType: route.query.orderType
    })
  },

  {
    path: 'defmatplanass',
    name: 'defmatplanass',
    component: () => import('@/views/Sclad/DefMatPlanAss/DefMatPlanAss.vue'),
    meta: { title: 'Дефицит на сборку' }
  },

  {
    path: 'defmatplan',
    name: 'defmatplan',
    component: () => import('@/views/Sclad/DefMatPlan/DefMatPlan.vue'),
    meta: { title: 'Дефицит на металлообработку' }
  },

  {
    path: 'ostatokprod',
    name: 'ostatokprod',
    component: () => import('@/views/Sclad/OstatkPCBD/OstatkPCBD.vue'),
    meta: { title: $tt('views.ostatkiPCBD.title') },
    props: route => ({
      // Поисковая строка по продукции
      qProduct: route.query.qProduct,
      // Поисковая строка по сборочным единицам
      qCbed: route.query.qCbed,
      // Поисковая строка по деталям
      qDetal: route.query.qDetal
    })
  },

  {
    path: 'ostatolmat',
    name: 'ostatolmat',
    component: () => import('@/views/Sclad/OstatkiMat/OstatkiMat.vue'),
    meta: { title: 'Остаток материалов' }
  },

  {
    path: 'movingorder',
    name: 'movingorder',
    component: () => import('@/views/Sclad/MovingOrder/MovingOrder.vue'),
    meta: { title: 'Перемещение' }
  },

  {
    path: 'ordertoway',
    name: 'ordertoway',
    component: () => import('@/views/Sclad/OrderToWay/OrderToWay.vue'),
    meta: { title: 'Заказано/в пути' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,

      // Тип заказа
      type: route.query.type,

      // Дата начала
      rangeStart: route.query.rangeStart,

      // Дата окончания
      rangeEnd: route.query.rangeEnd
    })
  },

  {
    path: 'issuetopull',
    name: 'issuetopull',
    component: () => import('@/views/Sclad/IssueToPull/IssueToPull.vue'),
    meta: { title: 'Склад: Задачи на отгрузку' },
    props: route => ({
      // Поисковая строка
      q: route.query.q,
      // Дата начала диапазона
      rangeStart: route.query.rangeStart,
      // Дата окончания диапазона
      rangeEnd: route.query.rangeEnd,
      // Идентификатор покупателя
      buyerId: route.query.buyerId,
      // Выбранные статусы
      status: route.query.status
    })
  },

  {
    path: 'completcbed',
    name: 'completcbed',
    component: () =>
      import('@/views/Sclad/Complect/CompletCbed/CompletCbed.vue'),
    meta: { title: 'Комплектация сборок на план' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,

      // Родительский элемент
      parentIds: route.query.parentIds,

      // Выбранные заказы
      ordersIds: route.query.ordersIds,

      // Тип заказов
      orderType: route.query.orderType,

      // Фильтр по статусу
      type: route.query.type
    })
  },

  {
    path: 'complectizd',
    name: 'complectizd',
    component: () =>
      import('@/views/Sclad/Complect/ComplectIzd/ComplectIzd.vue'),
    meta: { title: 'Комплектация изделий на план' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,

      // Выбранные заказы
      ordersIds: route.query.ordersIds,

      // Тип заказов
      orderType: route.query.orderType,

      // Фильтр по статусу
      type: route.query.type
    })
  },

  {
    path: 'ordersuppliers',
    name: 'ordersuppliers',
    component: () => import('@/views/Sclad/OrderSuppliers/OrderSuppliers.vue'),
    meta: { title: 'Заказаны у поставщиков' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,
      // Дата начала
      rangeStart: route.query.rangeStart,
      // Дата окончания
      rangeEnd: route.query.rangeEnd,
      // Тип выборки
      type: route.query.type,
      // Фильтр по статусу
      status: route.query.status
    })
  },

  {
    path: 'deficitcbed',
    name: 'deficitcbed',
    component: () => import('@/views/Sclad/DeficitCbed/DeficitCbed.vue'),
    meta: { title: 'Дефицит сборочных единиц' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,

      // Фильтр статуса
      statusWorking: route.query.statusWorking,

      // Выбранные заказы
      ordersIds: route.query.ordersIds,

      // Тип заказов
      orderType: route.query.orderType,

      // Снято с производства
      isDiscontinued: route.query.isDiscontinued
    })
  },

  {
    path: 'deficitizd',
    name: 'deficitizd',
    component: () => import('@/views/Sclad/DeficitIzd/DeficitIzd.vue'),
    meta: { title: 'Дефицит продукции' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,

      // Фильтр статуса
      statusWorking: route.query.statusWorking,

      // Выбранные заказы
      ordersIds: route.query.ordersIds,

      // Тип заказов
      orderType: route.query.orderType,

      // Снято с производства
      isDiscontinued: route.query.isDiscontinued
    })
  },

  {
    path: 'deficitmaterial',
    name: 'deficitmaterial',
    component: () =>
      import('@/views/Sclad/DeficitMaterial/DeficitMaterial.vue'),
    meta: { title: 'Дефицит материалов' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,

      // Фильтр статуса
      statusWorking: route.query.statusWorking,

      // Выбранные заказы
      ordersIds: route.query.ordersIds,

      // Тип заказов
      orderType: route.query.orderType,

      // Тип свитчера сущности
      sTypeEntity: route.query.sTypeEntity,

      // Подтип свитчера сущности
      sSubtypeEntity: route.query.sSubtypeEntity,

      // id выбранного типа
      entityTypeId: route.query.entityTypeId,

      // id выбранного подтипа
      entitySubtypeId: route.query.entitySubtypeId
    })
  },

  {
    path: 'deficitdetal',
    name: 'deficitdetal',
    component: () => import('@/views/Sclad/DeficitDetal/DeficitDetal.vue'),
    meta: { title: 'Дефицит деталей' },
    props: route => ({
      // Фильтры
      // Поисковая строка
      q: route.query.q,

      // Фильтр статуса
      statusWorking: route.query.statusWorking,

      // Выбранные заказы
      ordersIds: route.query.ordersIds,

      // Тип заказов
      orderType: route.query.orderType,

      // Снято с производства
      isDiscontinued: route.query.isDiscontinued
    })
  },

  {
    path: 'ordercomplit',
    name: 'ordercomplit',
    component: () => import('@/views/Sclad/OrderComplit/OrderComplit.vue'),
    meta: { title: 'Отгруженные заказы' },
    props: route => ({
      // Поисковая строка
      q: route.query.q,
      // Дата начала диапазона
      rangeStart: route.query.rangeStart,
      // Дата окончания диапазона
      rangeEnd: route.query.rangeEnd
    })
  },

  {
    path: 'revision/:entityType/:entityId',
    name: 'revision',
    component: () => import('@/views/Sclad/Revision/Revision.vue'),
    meta: { title: 'Ревизия' },
    props: route => ({
      q: route.query.q,
      historyQ: route.query.historyQ,
      typeObject: route.query.typeObject
    })
  },

  {
    path: 'movement-object',
    name: 'movement-object',
    component: () => import('@/views/Sclad/MovementObject/MovementObject.vue'),
    meta: { title: $tt('views.movement.title') },
    props: route => ({
      parentIds: route.query.parentIds,
      rangeStart: route.query.rangeStart,
      rangeEnd: route.query.rangeEnd
    })
  },

  {
    path: '',
    name: 'sclad',
    component: () => import('@/views/Sclad/Sclad.vue')
  },

  rackRoute,
  metalloworkingscladRoute,
  assemblescladRoute,

  getMultyRoute(boardProductionRoute, 'sclad-board-production'),
  getMultyRoute(onlineBoardRoute, 'sclad-online-board')
];

const scladRoute: RouteRecordRaw = {
  path: '/sclad',
  children: scaldChildren,
  meta: { title: 'Склад' }
};

export default scladRoute;
