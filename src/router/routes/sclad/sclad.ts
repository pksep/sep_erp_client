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
      entityId: route.query.entityId,
      entityType: route.query.entityType,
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
      status: route.query.status,
      // Плановая готовность склада
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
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
      status: route.query.status,
      // Фильтр несоответствия требуемой складской дате
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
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
      isDiscontinued: route.query.isDiscontinued,

      // Несоответствие требуемой дате
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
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
      isDiscontinued: route.query.isDiscontinued,

      // Несоответствие требуемой дате
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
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
      entitySubtypeId: route.query.entitySubtypeId,

      // Несоответствие требуемой дате
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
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
      isDiscontinued: route.query.isDiscontinued,

      // Несоответствие требуемой дате
      warehouseReadinessDateFilter: route.query.warehouseReadinessDateFilter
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
