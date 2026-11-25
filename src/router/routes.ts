// Views
import WorkTable from '@/views/WorkTable/WorkTable.vue';

import NotFound from '@/views/UI/NotFound.vue';
import settingsRoute from '@/router/routes/settings/settings';
import { RouteRecordRaw, RouterView } from 'vue-router';
import profileRoute from '@/router/routes/profile/profile';

import productionRoute from '@/router/routes/production/production';
import scladRoute from '@/router/routes/sclad/sclad';
import issueshipmentRoute from '@/router/routes/issueshipment/issueshipment';
import inventaryRoute from '@/router/routes/inventary/inventary';
import baseProductRoute from '@/router/routes/base-product/base-product';
import equipmentRoute from '@/router/routes/equipment/equipment';
import instrumentRoute from '@/router/routes/instrument/instrument';
import materialRoute from '@/router/routes/material/material';
import getMultyRoute from '@/router/utils/getMultyRoute';
import taskByToperationRoute from '@/router/routes/multy-use/task-by-toperation';
import operationMetallRoute from '@/router/routes/multy-use/operation-metall';
import operationAssemblyRoute from '@/router/routes/multy-use/operation-assembly';
import Health from '@/views/UI/Health.vue';
import crmRoutes from '@/router/routes/crm/crm';

/**
 * Объект со всеми роутами
 * значения name/path должны быть уникальны, иначе будет кидать на страницу "NotFound"
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/apps/',
    name: 'mobile-app-shell',
    component: () => import('@/views/MobileApps/MobileAppsLayout.vue'),
    children: [
      {
        path: '',
        name: 'mobile-apps',
        component: () => import('@/views/MobileApps/AppCatalog.vue'),
        meta: { title: 'Приложения' }
      },
      {
        path: 'login',
        name: 'mobile-login',
        component: () => import('@/views/Authorization.vue'),
        meta: { title: 'Вход' }
      },
      {
        path: 'revision',
        name: 'mobile-revision',
        component: () => import('@/views/MobileApps/RevisionHistory.vue'),
        meta: {
          title: 'Ревизия',
          permission: { resource: 'apps.revision', action: 'view' }
        }
      },
      {
        path: 'revision/print/:materialId(\\d+)',
        name: 'mobile-revision-print',
        component: () => import('@/views/MobileApps/RevisionEntry.vue'),
        meta: {
          title: 'Печать QR-кода',
          permission: {
            allOf: [
              { resource: 'apps.revision', action: 'view' },
              { resource: 'apps.revision', action: 'update' }
            ]
          }
        }
      },
      {
        path: 'revision/new/:entityType(material|detal|cbed|product|instrument|equipment|inventary)?/:materialId(\\d+)?',
        name: 'mobile-revision-entry',
        component: () => import('@/views/MobileApps/RevisionEntry.vue'),
        meta: {
          title: 'Новая операция',
          permission: {
            allOf: [
              { resource: 'apps.revision', action: 'view' },
              { resource: 'apps.revision', action: 'update' }
            ]
          }
        }
      }
    ]
  },
  {
    component: () => import('@/layouts/MainLayout.vue'),
    path: '/',
    children: [
      {
        path: '/mcp/connect',
        name: 'mcp-connect',
        component: () => import('@/views/Mcp/McpConnect.vue'),
        meta: { title: 'Подключение агента' }
      },
      ...crmRoutes,
      {
        path: '',
        name: 'main',
        component: WorkTable,
        meta: {
          // Главная служит безопасной точкой возврата, даже если роль не имеет
          // разрешений на остальные разделы приложения.
          title: 'Главная',
          public: true
        },
        props: route => ({
          type: route.query.type
        })
      },

      {
        path: '/archive',
        name: 'archive',
        component: () => import('@/views/Archive/Archive.vue'),
        meta: {
          title: 'Архив',
          permission: { resource: 'control.archive', action: 'view' }
        },
        props: route => ({
          // Фильтр старта даты
          type: route.query.type,

          q: route.query.q
        })
      },

      {
        path: '/projects',
        meta: { title: 'Проекты' },
        component: RouterView,
        children: [
          {
            path: '',
            name: 'projects',
            component: () => import('@/views/TaskBoard/ProjectsPage.vue'),
            meta: {
              permission: { resource: 'general.projects', action: 'view' }
            }
          },
          {
            path: ':id',
            name: 'project',
            component: () => import('@/views/TaskBoard/ProjectPage.vue'),
            meta: {
              title: 'Проект',
              permission: { resource: 'general.projects', action: 'view' }
            }
          }
        ]
      },

      {
        path: '/calendar',
        name: 'calendar',
        component: () => import('@/views/Calendar/CalendarPage.vue'),
        meta: {
          title: 'Календарь',
          permission: { resource: 'general.calendar', action: 'view' }
        }
      },

      {
        path: '/knowledge-base/:id?',
        name: 'knowledge-base',
        component: () => import('@/views/KnowledgeBase/KnowledgeBasePage.vue'),
        props: true,
        meta: { title: 'База знаний' }
      },

      {
        path: '/testImg',
        name: 'testImg',
        component: () => import('@/views/TestPages/TestImg.vue'),
        meta: {
          title: 'Тестовая страница изображения',
          system: true
        }
      },

      {
        path: '/time-tracking',
        name: 'time-tracking',
        component: () => import('@/views/TimeTracking/TimeTrackingPage.vue'),
        meta: {
          title: 'Учёт времени',
          permission: { resource: 'general.time-tracking', action: 'view' }
        }
      },

      {
        path: '/resultworks',
        name: 'resultwork',
        component: () => import('@/views/ResultWork/ResultWork.vue'),
        props: route => ({
          // Фильтр старта даты
          startDate: route.query.startDate,

          // Фильтр окончания даты
          endDate: route.query.endDate,

          // Фильтр ответственных пользователей по id
          responsibleUserIds: route.query.responsibleUserIds,

          // Фильтр типа операции (id)
          typeOperation: route.query.typeOperation,

          // Поисковая строка
          q: route.query.q
        }),
        meta: {
          title: 'Результаты работы',
          permission: { resource: 'general.work-results', action: 'view' }
        }
      },

      {
        path: '/filebase',
        name: 'filebase',
        component: () => import('@/views/File/BaseFile.vue'),
        props: route => ({
          // Категория файлов
          fileCategory: route.query.fileCategory,
          // Тип файла
          fileType: route.query.fileType,
          // Поисковая строка
          fileQ: route.query.fileQ
        }),
        meta: {
          title: 'База Файлов',
          permission: { resource: 'files.library', action: 'view' }
        }
      },
      {
        path: '/contactbase',
        name: 'contactbase',
        component: () => import('@/views/Contact/BaseContacts.vue'),
        props: route => ({
          // Поисковая строка
          contactQ: route.query.contactQ,
          // Фильтр по отметке
          contactAttention: route.query.contactAttention,
          // Сортировка по дате
          contactDate: route.query.contactDate,
          // Фильтр "показать мои"
          contactOwn: route.query.contactOwn,
          // Фильтр по входящему поставщику
          contactInboundSupplier: route.query.contactInboundSupplier,
          // Выбранные типы компаний контакта
          contactTypes: route.query.contactTypes,
          // Выбранные компании
          contactCompanyIds: route.query.contactCompanyIds
        }),
        meta: {
          title: 'База контактов',
          permission: {
            anyOf: [
              { resource: 'catalog.contacts', action: 'view' },
              { resource: 'chat.clients', action: 'view' }
            ]
          }
        }
      },
      {
        path: '/companybase',
        name: 'companybase',
        component: () => import('@/views/Company/BaseCompany.vue'),
        props: route => ({
          // Поисковая строка
          companyQ: route.query.companyQ,
          // Фильтр по отметке
          companyAttention: route.query.companyAttention,
          // Сортировка по дате
          companyDate: route.query.companyDate,
          // Фильтр "показать мои"
          companyOwn: route.query.companyOwn,
          // Выбранные типы компаний
          companyTypes: route.query.companyTypes,
          // Выбранное оборудование
          companyEquipmentIds: route.query.companyEquipmentIds,
          // Выбранные инструменты
          companyInstrumentIds: route.query.companyInstrumentIds,
          // Выбранная техника и инвентарь
          companyInventaryIds: route.query.companyInventaryIds,
          // Выбранные материалы
          companyMaterialIds: route.query.companyMaterialIds
        }),
        meta: {
          title: 'База компаний',
          permission: { resource: 'catalog.companies', action: 'view' }
        }
      },

      {
        path: '/actions',
        name: 'actions',
        component: () => import('@/views/Settings/Actions.vue'),
        meta: {
          title: 'История действий',
          permission: { resource: 'control.actions', action: 'view' }
        },
        props: route => ({
          // Начальная дата фильтра
          startDate: route.query.startDate,

          // Конечная дата фильтра
          endDate: route.query.endDate,

          // id пользователя в фильтре
          responsibleUserIds: route.query.responsibleUserIds,

          // тип сущности в фильтре
          typeEntity: route.query.typeEntity
        })
      },

      getMultyRoute(taskByToperationRoute, 'task-by-toperation'),
      getMultyRoute(operationMetallRoute, 'operation-metall'),
      getMultyRoute(operationAssemblyRoute, 'operation-assemble'),

      // Настройки
      settingsRoute,
      // Профиль
      profileRoute,
      // Производство
      productionRoute,
      {
        path: 'production-model',
        name: 'production-model',
        component: () => import('@/views/ProductionModel/ProductionModel.vue'),
        meta: {
          title: 'Симуляция',
          permission: { resource: 'production.overview', action: 'view' }
        }
      },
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
    ]
  },

  {
    path: '/404',
    name: 'not-found',
    component: NotFound,
    meta: {
      title: 'Страница не найдена',
      public: true
    }
  },

  {
    path: '/:catchAll(.*)',
    component: NotFound,
    meta: {
      title: 'Страница не найдена',
      public: true
    }
  },

  {
    path: '/health',
    component: Health,
    meta: {
      title: 'Проверка сервиса',
      public: true
    }
  }
];
