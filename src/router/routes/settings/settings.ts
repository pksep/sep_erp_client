import { RouteRecordRaw } from 'vue-router';

const settingsChildren: RouteRecordRaw[] = [
  {
    path: '',
    name: 'settings',
    component: () => import('@/views/Settings')
  },
  {
    path: 'materials/:instance',
    name: 'materials',
    component: () => import('@/views/Settings/MaterialsPage'),
    props: route => ({
      // Выбранный тип материала
      settingsMaterialTypeId: route.query.settingsMaterialTypeId,

      // Выбранный подтип материала
      settingsMaterialSubtypeId: route.query.settingsMaterialSubtypeId,

      // Поиск по типам материалов
      settingsMaterialTypeQ: route.query.settingsMaterialTypeQ,

      // Поиск по подтипам материалов
      settingsMaterialSubtypeQ: route.query.settingsMaterialSubtypeQ
    }),
    beforeEnter: (to, from, next) => {
      const instance = to.params.instance;
      switch (instance) {
        case '1':
          to.meta.title = `Базы материалов; материалы для заготовок`;
          break;
        case '2':
          to.meta.title = `Базы материалов; покупные детали`;
          break;
        case '3':
          to.meta.title = `Базы материалов; расходные материалы`;
          break;

        default:
          to.meta.title = `Базы материалов`;
          break;
      }
      next();
    }
  },
  {
    path: 'employee',
    name: 'employee',
    component: () => import('@/views/Settings/UsersPage'),
    meta: {
      title: 'Сотрудники'
    }
  },
  {
    path: 'edizm',
    name: 'edizm',
    component: () => import('@/views/Settings/EdizmPage.vue'),
    meta: {
      title: 'Единицы измерений'
    }
  },
  {
    path: 'rolesuser',
    name: 'rolesuser',
    component: () => import('@/views/Settings/RoliUserPage'),
    meta: {
      title: 'Роли'
    }
  },
  {
    path: 'basetech',
    name: 'basetech',
    component: () => import('@/views/Settings/BaseTechInvPage'),
    props: route => ({
      // Выбранный тип инвентаря
      settingsInventaryTypeId: route.query.settingsInventaryTypeId,

      // Выбранный подтип инвентаря
      settingsInventarySubtypeId: route.query.settingsInventarySubtypeId,

      // Поиск по типам инвентаря
      settingsInventaryTypeQ: route.query.settingsInventaryTypeQ,

      // Поиск по подтипам инвентаря
      settingsInventarySubtypeQ: route.query.settingsInventarySubtypeQ
    }),
    meta: {
      title: 'База непроизводственной техники и инвентаря'
    }
  },
  {
    path: 'baseoborud',
    name: 'baseoborud',
    component: () => import('@/views/Settings/BaseOborud'),
    meta: {
      title: 'База оборудования'
    },
    props: route => ({
      qType: route.query.qType,
      qSubType: route.query.qSubType
    })
  },
  {
    path: 'diffsklad',
    name: 'diffsklad',
    component: () => import('@/views/Settings/DiffSklad'),
    meta: {
      title: 'Дефицит на складе'
    }
  },
  {
    path: 'instrosn',
    name: 'instrosn',
    component: () => import('@/views/Settings/InstrOsnastPage'),
    props: route => ({
      // Выбранный тип инструмента
      settingsInstrumentTypeId: route.query.settingsInstrumentTypeId,

      // Выбранный подтип инструмента
      settingsInstrumentSubtypeId: route.query.settingsInstrumentSubtypeId,

      // Поиск по типам инструмента
      settingsInstrumentTypeQ: route.query.settingsInstrumentTypeQ,

      // Поиск по подтипам инструмента
      settingsInstrumentSubtypeQ: route.query.settingsInstrumentSubtypeQ
    }),
    meta: {
      title: 'База инструмента и оснастки'
    }
  },

  {
    path: 'opertechproc',
    name: 'opertechproc',
    component: () => import('@/views/Settings/OperationTehPage'),
    meta: {
      title: 'Типы операций'
    }
  },

  {
    path: 'uthetwtime',
    name: 'uthetwtime',
    component: () => import('@/views/Settings/UthetWorkTimePage'),
    props: route => ({
      // Начало диапазона учета времени
      uthetWorkTimeStartDate: route.query.uthetWorkTimeStartDate,

      // Окончание диапазона учета времени
      uthetWorkTimeEndDate: route.query.uthetWorkTimeEndDate
    }),
    meta: {
      title: 'Учет времени'
    }
  },

  {
    path: 'dolznuser',
    name: 'dolznuser',
    component: () => import('@/views/Settings/DolznUser'),
    meta: { title: 'Должности сотрудников' }
  },

  {
    path: 'pricehors',
    name: 'pricehors',
    component: () => import('@/views/Settings/PriceHorsPage'),
    meta: {
      title: 'Стоимость норма-часа'
    }
  },

  {
    path: 'savebasedata',
    name: 'savebasedata',
    component: () => import('@/views/Settings/SaveBaseData'),
    meta: {
      title: 'Сохранение баз данных'
    }
  },
  {
    path: 'notifications',
    name: 'notifications',
    component: () => import('@/views/Settings/NotificationsSettingsPage.vue'),
    meta: {
      title: 'Настройки уведомлений'
    }
  },

  {
    path: 'exception',
    name: 'exception',
    component: () => import('@/views/Settings/Exception.vue'),
    meta: {
      title: 'Исключения'
    }
  }
];

const settingsRoute: RouteRecordRaw = {
  path: '/settings',
  children: settingsChildren,
  meta: {
    title: 'Настройки'
  }
};

export default settingsRoute;
