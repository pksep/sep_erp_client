import { TourStep } from '@/stores/onboarding';

export const companyBaseTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Main"]' },
    content: {
      title: 'База компаний',
      description:
        'Здесь вы можете управлять списком компаний, добавлять новых контрагентов и просматривать информацию о них.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseCompany-Filter-Features-Inbound-Supplier"]'
    },
    content: {
      title: 'Тип компании',
      description: 'Фильтрация компаний по наличию прихода'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Filter-Type"]' },
    content: {
      title: 'Тип компании',
      description: 'Фильтрация компаний по типу: Покупатель, Поставщик, Дилер.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Filter-Attachment"]' },
    content: {
      title: 'Поставка/Покупка',
      description:
        'Фильтр по типу продукции: Материалы, Оборудование, Инструменты, Инвентарь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Filter-Features-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description: 'Сортировка списка компаний по дате создания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseCompany-Filter-Features-Attention"]'
    },
    content: {
      title: 'Фильтр по отметке',
      description: 'Показать только компании с особыми отметками (внимание).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Filter-Features-Own"]' },
    content: {
      title: 'Показать мои',
      description: 'Показать компании, созданные текущим пользователем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Table-Check"]' },
    content: {
      title: 'Выбор',
      description: 'Выбор одной или нескольких компаний для массовых действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Table-INN"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Table-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Название компании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Table-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип взаимодействия с компанией.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Table-Date"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата добавления компании в базу.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="BaseCompany-Table-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск компании по ИНН или наименованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Buttons-Create"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой компании в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Buttons-Archive"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение выбранных компаний в архив.'
    }
  }
];
