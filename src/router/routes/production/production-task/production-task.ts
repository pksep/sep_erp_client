import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import taskByToperationMetalloworkingRoute from '@/router/routes/multy-use/task-by-toperation-metalloworking';
import getMultyRoute from '@/router/utils/getMultyRoute';
import { RouteRecordRaw } from 'vue-router';

const productionTaskChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'production-task',
    component: () =>
      import('@/views/Production/ProductionTask/ProductionTask.vue'),
    meta: {
      permission: { resource: 'production.tasks', action: 'view' }
    },
    props: route => ({
      type: route.query.type,
      status: route.query.status,
      q: route.query.q
    })
  },

  {
    path: 'create-production-task/:productionType',
    name: 'create-production-task',
    component: () =>
      import(
        '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue'
      ),
    meta: {
      title: 'Создание производственного задания',
      permission: { resource: 'production.tasks', action: 'view' }
    },
    props: route => ({
      q: route.query.q,
      parentIds: route.query.parentIds,
      ordersIds: route.query.ordersIds,
      orderType: route.query.orderType,
      typeOperationIds: route.query.typeOperationIds,
      productionTaskIds: route.query.productionTaskIds,
      rangeStart: route.query.rangeStart,
      rangeEnd: route.query.rangeEnd,
      sortReadiness: route.query.sortReadiness,
      deficitFilter: route.query.deficitFilter,
      shouldReadinessToComplectation: route.query.shouldReadinessToComplectation
    })
  },

  {
    path: 'task-by-user/:taskId/:userId',
    name: 'task-by-user',
    component: () => import('@/views/Production/ProductionTask/TaskByUser.vue'),
    props: route => ({
      // Фильтр старта даты
      startDate: route.query.startDate,

      // Фильтр окончания даты
      endDate: route.query.endDate,

      readyStartDate: route.query.readyStartDate,
      readyEndDate: route.query.readyEndDate,
      automaticReadyStartDate: route.query.automaticReadyStartDate,
      automaticReadyEndDate: route.query.automaticReadyEndDate,
      operationsReadyStartDate: route.query.operationsReadyStartDate,
      operationsReadyEndDate: route.query.operationsReadyEndDate,

      // Производственное задание
      taskId: route.params.taskId,

      // Пользователь
      userId: route.params.userId,

      automaticStartDate: route.query.automaticStartDate,

      automaticEndDate: route.query.automaticEndDate,

      operationsStartDate: route.query.operationsStartDate,

      operationsEndDate: route.query.operationsEndDate,

      q: route.query.q,

      qAutomatic: route.query.qAutomatic,

      qOperations: route.query.qOperations
    }),
    meta: {
      title: 'Производственные задания по исполнителю',
      permission: { resource: 'production.tasks', action: 'view' }
    }
  },

  {
    path: 'task-by-equipment/:taskId/:equipmentId',
    name: 'task-by-equipment',
    component: () =>
      import('@/views/Production/ProductionTask/TaskByEquipment.vue'),
    props: route => ({
      // Фильтр старта даты
      startDate: route.query.startDate,

      // Фильтр окончания даты
      endDate: route.query.endDate,

      readyStartDate: route.query.readyStartDate,
      readyEndDate: route.query.readyEndDate,
      automaticReadyStartDate: route.query.automaticReadyStartDate,
      automaticReadyEndDate: route.query.automaticReadyEndDate,
      operationsReadyStartDate: route.query.operationsReadyStartDate,
      operationsReadyEndDate: route.query.operationsReadyEndDate,

      // Производственное задание
      taskId: route.params.taskId,

      // Оборудование
      equipmentId: route.params.equipmentId,

      automaticStartDate: route.query.automaticStartDate,

      automaticEndDate: route.query.automaticEndDate,

      operationsStartDate: route.query.operationsStartDate,

      operationsEndDate: route.query.operationsEndDate,

      cbedStartDate: route.query.cbedStartDate,

      cbedEndDate: route.query.cbedEndDate,
      cbedReadyStartDate: route.query.cbedReadyStartDate,
      cbedReadyEndDate: route.query.cbedReadyEndDate,

      q: route.query.q,

      qAutomatic: route.query.qAutomatic,

      qOperations: route.query.qOperations,

      qCbed: route.query.qCbed
    }),
    meta: {
      title: 'Производственное задание для оборудованию',
      permission: { resource: 'production.tasks', action: 'view' }
    }
  },

  getMultyRoute(taskByToperationRoute, 'production-task-by-toperation'),
  getMultyRoute(
    taskByToperationMetalloworkingRoute,
    'task-by-toperation-metalloworking'
  )
];

const productionTaskRoute: RouteRecordRaw = {
  path: 'production-task',
  children: productionTaskChildren,
  meta: {
    title: 'Производственные задания',
    permission: { resource: 'production.tasks', action: 'view' }
  }
};

export default productionTaskRoute;
