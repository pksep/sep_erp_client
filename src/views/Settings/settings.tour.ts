import { TourStep } from '@/stores/onboarding';

/**
 * @title Настройки
 * @type Страница
 */
export const settingsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Header"]' },
    content: {
      title: 'Настройки',
      description: 'Настройки приложения ERP.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Emploee"]' },
    content: {
      title: 'Сотрудники',
      description:
        'Управление списком сотрудников: добавление, редактирование и удаление сотрудников.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Edizm"]' },
    content: {
      title: 'Единицы измерения',
      description: 'Настройка единиц измерения в системе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Materials1"]' },
    content: {
      title: 'База материалов заготовок',
      description: 'Настройки типа и подтипа материалов заготовок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Materials2"]' },
    content: {
      title: 'База материалов покупных деталей',
      description: 'Настройки типа и подтипа покупных деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Materials3"]' },
    content: {
      title: 'База расходных материалов',
      description: 'Настройки типа и подтипа расходных материалов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Opertechproc"]' },
    content: {
      title: 'Типы операций',
      description:
        'Настройка типов операций, добавление, редактирование, архивация, назначение ответсвенных исполнителей, оборудования, норм времени и т.д.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Instrosn"]' },
    content: {
      title: 'База инструмента и оснастки',
      description: 'Настройка типов и подтипов сущностей справочника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Baseoborud"]' },
    content: {
      title: 'База оборудования',
      description: 'Настройки типа и подтипа производственного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Basetech"]' },
    content: {
      title: 'База непроизводственной техники и инвентаря',
      description: 'Настройка типов и подтипов сущностей справочника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Diffsklad"]' },
    content: {
      title: 'Дефицит на складе',
      description: 'Настройка учёта дефицита на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Uthetwtime"]' },
    content: {
      title: 'Учёт рабочего времени',
      description: 'Настройка параметров учёта рабочего времени сотрудников.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Rolesuser"]' },
    content: {
      title: 'Роли пользователей',
      description: 'Настройка прав доступа для ролей пользователей в системе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-ChatAccess"]' },
    content: {
      title: 'Роли чата',
      description:
        'Открывает настройки персональных разрешений сотрудников для разделов чата.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Apps"]' },
    content: {
      title: 'Приложения',
      description: 'Открывает каталог приложений ERP, доступных по правам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Dolznuser"]' },
    content: {
      title: 'Должности сотрудников',
      description: 'Управление справочником должностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Pricehors"]' },
    content: {
      title: 'Стоимость нормо-часа',
      description: 'Настройка расценок за нормо-час работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Savebasedata"]' },
    content: {
      title: 'Сохранение базы данных',
      description: 'Настройки резервного копирования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Actions"]' },
    content: {
      title: 'История изменений',
      description: 'Просмотр журнала изменений в системе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Notifications"]' },
    content: {
      title: 'Настройки уведомлений',
      description:
        'Открывает выбор событий ERP, по которым учётная запись получает уведомления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SettingsPage-Link-Exceptions"]' },
    content: {
      title: 'Исключения',
      description:
        'Открывает настройки исключений для проверки обозначений и артикулов.'
    }
  }
];
