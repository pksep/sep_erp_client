// Views
import WorkTable from '@/views/WorkTable/WorkTable.vue';
import BaseFile from '@/views/File/BaseFile.vue';
import Library from '@/views/Library/Library.vue';
import ResultWork from '@/views/ResultWork/ResultWork.vue';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import ProductionTaskByUser from '@/views/Production/ProductionTask/TaskByUser.vue';
import ProductionTaskByTOperation from '@/views/Production/ProductionTask/TaskByTOperation.vue';
import SuccessAuthorizationSolidWorks from '@/views/SolidWorks/SuccessAuthorization.vue';
import BaseContacts from '@/views/Contact/BaseContacts.vue';
import BaseCompany from '@/views/Company/BaseCompany.vue';

import Archive from '@/views/Archive/Archive.vue';
import OparationDetalMetalloworking from '@/views/Metalloworking/OperationMetall.vue';
import OperationAssembly from '@/views/Assembly/OperationAssemble.vue';
import NotFound from '@/views/UI/NotFound.vue';
import settingsRoute from '@/router/routes/settings/settings';
import { RouteRecordRaw } from 'vue-router';
import profileRoute from '@/router/routes/profile/profile';

import productionRoute from '@/router/routes/production/production';
import scladRoute from '@/router/routes/sclad/sclad';
import issueshipmentRoute from '@/router/routes/issueshipment/issueshipment';
import inventaryRoute from '@/router/routes/inventary/inventary';
import baseDetalRoute from '@/router/routes/base-detal/base-detal';
import equipmentRoute from '@/router/routes/equipment/equipment';
import instrumentRoute from '@/router/routes/instrument/instrument';
import materialRoute from '@/router/routes/material/material';
import Actions from '@/views/Settings/Actions.vue';

const changeMeta = (to: any, from: any, next: any): void => {
  const index = routes.findIndex(route => route.name === to.name);
  const prevIndex = routes.findIndex(route => route.name === from.name);

  if (from.path !== '/' && routes[index]) {
    if (!routes[index].meta) {
      routes[index].meta = {};
    }
    if (routes[prevIndex]?.meta?.parent !== routes[index].path)
      routes[index].meta.parent = from.path;
  } else {
    routes[index].meta = { parent: to?.meta?.parent || null };
  }
  next();
};

/**
 * Объект со всеми роутами
 * значения name/path должны быть уникальны, иначе будет кидать на страницу "NotFound"
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'main',
    component: WorkTable,
    meta: { title: 'Главная' },
    children: []
  },

  {
    path: '/archive',
    name: 'archive',
    component: Archive,
    meta: { title: 'Архив' }
  },
  {
    path: '/metalloworking/operation-metall/:operation/:name_operation',
    name: 'operation-metall',
    component: OparationDetalMetalloworking,
    props: true,
    beforeEnter: changeMeta,
    meta: {
      title: 'Операции металлообработки'
    }
  },
  {
    path: '/assembly/operation-assemble/:operationId/:operationName',
    name: 'Операция сборки',
    component: OperationAssembly,
    props: true,
    beforeEnter: changeMeta
  },

  {
    path: '/resultwork',
    name: 'resultwork',
    component: ResultWork,
    meta: { title: 'Результаты работ' }
  },
  {
    path: '/library',
    name: 'Библиотека ',
    component: Library
  },

  {
    path: '/filebase',
    name: 'filebase',
    component: BaseFile,
    meta: { title: 'База Файлов' }
  },
  {
    path: '/contactbase',
    name: 'contactbase',
    component: BaseContacts,
    meta: { title: 'База контактов' }
  },
  {
    path: '/companybase',
    name: 'companybase',
    component: BaseCompany,
    meta: { title: 'Компаний' }
  },

  {
    path: '/task-by-toperation',
    meta: { parent: '/production-task' },
    name: 'Производственные задания по операции',
    component: ProductionTaskByTOperation,
    beforeEnter: changeMeta
  },

  {
    path: '/create-production-task/:productionType',
    name: 'Создание производственного задания',
    component: CreateProductionTask
  },
  {
    path: '/task-by-user/:taskId/:userId',
    name: 'Производственное задание для пользователя',
    component: ProductionTaskByUser,
    props: true
  },

  {
    path: '/solidworks-oidc',
    name: 'SolidWorks Синхронизация',
    component: SuccessAuthorizationSolidWorks
  },
  {
    path: '/actions',
    name: 'actions',
    component: Actions,
    meta: {
      title: 'История действий'
    }
  },
  {
    path: '/:catchAll(.*)',
    name: 'Страница не найдена',
    component: NotFound
  },

  // Настройки
  settingsRoute,
  // Профиль
  profileRoute,
  // Производство
  productionRoute,
  // Задачи на отгрузку
  issueshipmentRoute,
  // Склад
  scladRoute,
  // База деталей
  baseDetalRoute,
  // База оборудования
  equipmentRoute,
  // База инструмента и оснастки
  instrumentRoute,
  // База техники и инвентаря
  inventaryRoute,
  // База материалов
  materialRoute
];
