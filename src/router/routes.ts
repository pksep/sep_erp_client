// Views
import WorkTable from '@/views/WorkTable/WorkTable.vue';
import BaseFile from '@/views/File/BaseFile.vue';
import Library from '@/views/Library/Library.vue';
import ResultWork from '@/views/ResultWork/ResultWork.vue';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import ProductionTaskByUser from '@/views/Production/ProductionTask/TaskByUser.vue';
import SuccessAuthorizationSolidWorks from '@/views/SolidWorks/SuccessAuthorization.vue';
import BaseContacts from '@/views/Contact/BaseContacts.vue';
import BaseCompany from '@/views/Company/BaseCompany.vue';

import Archive from '@/views/Archive/Archive.vue';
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
import getMultyRoute from '@/router/utils/getMultyRoute';
import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';

/**
 * Объект со всеми роутами
 * значения name/path должны быть уникальны, иначе будет кидать на страницу "NotFound"
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    children: [
      {
        path: '',
        name: 'main',
        component: WorkTable,
        meta: { title: 'Главная' }
      },

      getMultyRoute(taskByToperationRoute, 'task-by-toperation'),
      getMultyRoute(operationMetallRoute, 'operation-metall'),
      getMultyRoute(operationAssemblyRoute, 'operation-assemble')
    ]
  },

  {
    path: '/archive',
    name: 'archive',
    component: Archive,
    meta: { title: 'Архив' }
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
