// Views
import WorkTable from '@/views/WorkTable/WorkTable.vue';
import BaseFile from '@/views/File/BaseFile.vue';
import ResultWork from '@/views/ResultWork/ResultWork.vue';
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
import baseProductRoute from '@/router/routes/base-product/base-product';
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
        component: WorkTable
      },

      getMultyRoute(taskByToperationRoute, 'task-by-toperation'),
      getMultyRoute(operationMetallRoute, 'operation-metall'),
      getMultyRoute(operationAssemblyRoute, 'operation-assemble'),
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
        props: route => ({
          userId: route.query.userId,
          startDate: route.query.startDate,
          endDate: route.query.endDate
        }),
        meta: { title: 'Результаты работы' }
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
        path: '/solidworks-oidc',
        name: 'solidworks-oidc',
        component: SuccessAuthorizationSolidWorks,
        meta: { title: 'SolidWorks Синхронизация' }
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
        path: '/404',
        name: 'not-found',
        component: NotFound,
        meta: {
          title: 'Страница не найдена'
        }
      },
      {
        path: '/:catchAll(.*)',
        component: NotFound,
        meta: {
          title: 'Страница не найдена'
        }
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
      // База продукции
      baseProductRoute,
      // База оборудования
      equipmentRoute,
      // База инструмента и оснастки
      instrumentRoute,
      // База техники и инвентаря
      inventaryRoute,
      // База материалов
      materialRoute
    ],
    meta: { title: 'Главная' }
  }
];
