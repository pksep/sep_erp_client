import type { TourStep } from '@/stores/onboarding';

/**
 * @title Роли пользователей
 * @type Страница
 */
export const roliUserPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="RoliUserPage-Main"]' },
    content: {
      title: 'Роли пользователей',
      description:
        'В разделе настраиваются права доступа для ролей ERP. По нажатию на название раздела открывается таблица. Переключатели в строках меняют отдельные права, переключатели над таблицей применяют действие ко всему разделу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RoliUserPage-Filter-Rol-1"]' },
    content: {
      title: 'Роль',
      description:
        'Фильтрует по выбранной роли. После выбора отображаются её сохранённые разрешения. Системная роль имеет полный набор прав и доступна для просмотра.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-general"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Основное',
      description:
        'Разрешения для главной страницы, результатов работы, учёта времени, проектов, CRM и календаря.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-account"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Личный кабинет',
      description: 'Разрешения на просмотр и изменение страницы «Мой профиль».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-chat"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Чат',
      description:
        'Персональный доступ к AI-ассистенту и разделу «Клиенты» настраивают на странице «Роли чата».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-catalog"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Базы',
      description:
        'Права на справочники изделий, сборочных единиц, деталей, материалов, оборудования, инструмента, инвентаря, контактов, компаний и файлов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-files"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Файлы',
      description:
        'Разрешения на просмотр, прикрепление и открепление файлов в карточках и документах ERP.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-shipping"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Отгрузка',
      description:
        'Права на просмотр, создание, изменение и архивирование задач на отгрузку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-warehouse"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Склад',
      description:
        'Разрешения для складских остатков, прихода и расхода, комплектации, дефицита и заказов склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-production"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Производство',
      description:
        'Права для производственных заданий, сборки, металлообработки, операций и онлайн-табло.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-control"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Контроль и история',
      description: 'Доступ к архиву, истории изменений и отметкам о выполнении.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-settings"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Настройки',
      description:
        'Права на справочники и настройки ERP, в том числе сотрудников, должности, роли и уведомления.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="RoliUserPage-Group-apps"] [data-tour-id="PermissionGroup-Heading"]'
    },
    content: {
      title: 'Приложения',
      description: 'Права на приложения «Ревизия» и «Поиск по фото».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RoliUserPage-Button-Sohranit-1"]' },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет разрешения выбранной роли. Кнопка доступна после изменения прав при наличии разрешения на редактирование.'
    }
  }
];
