import type { TourStep } from '@/stores/onboarding';

/**
 * @title Архив
 * @type Страница
 */
export const archiveTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Archive-Main"]' },
    content: {
      title: 'Архив',
      description:
        'Здесь собраны архивные записи по основным сущностям системы: изделиям, сборочным единицам, деталям, материалам, пользователям, оборудованию, инструментам, инвентарю и документам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Archive-EntityTypeFilter"]' },
    content: {
      title: 'Тип сущности',
      description:
        'Выберите категорию архива, чтобы показать только нужный тип записей. При смене категории таблица перестраивает набор столбцов и данные.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Count"]' },
    content: {
      title: 'Количество записей',
      description:
        'Показывает общее количество найденных архивных записей в выбранной категории.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по архивным записям выбранного типа сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер записи в таблице архива.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Articl"]' },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Tabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Rolename"]' },
    content: {
      title: 'Должность',
      description: 'Должность сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Initial"]' },
    content: {
      title: 'Инициалы',
      description: 'Фамилия Имя Отчество сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Updatedat"]' },
    content: {
      title: 'Дата',
      description: 'Дата архивной записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ArchiveTable-Description"]' },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Archive-RestoreButton"]' },
    content: {
      title: 'Восстановить',
      description:
        'Восстанавливает выбранную запись из архива после подтверждения. Для документов восстановление недоступно.'
    }
  }
];

export const archiveColumnTourSelectors: Record<string, string> = {
  articl: '[data-tour-id="ArchiveTable-Articl"]',
  description: '[data-tour-id="ArchiveTable-Description"]',
  designation: '[data-tour-id="ArchiveTable-Designation"]',
  initial: '[data-tour-id="ArchiveTable-Initial"]',
  name: '[data-tour-id="ArchiveTable-Name"]',
  number: '[data-tour-id="ArchiveTable-Number"]',
  roleName: '[data-tour-id="ArchiveTable-Rolename"]',
  tabel: '[data-tour-id="ArchiveTable-Tabel"]',
  type: '[data-tour-id="ArchiveTable-Type"]',
  updatedAt: '[data-tour-id="ArchiveTable-Updatedat"]'
};
