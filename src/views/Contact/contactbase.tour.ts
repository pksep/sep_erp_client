import { TourStep } from '@/stores/onboarding';

export const contactBaseTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseContact-Main"]' },
    content: {
      title: 'База контактов',
      description:
        'Здесь вы можете управлять списком контактов, добавлять новых и просматривать информацию о них.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Filter-Type"]' },
    content: {
      title: 'Тип компании',
      description:
        'Фильтрация контактов по типу связанной компании: Покупатель, Поставщик, Дилер.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Filter-Features-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description: 'Сортировка списка контактов по дате создания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseCompany-Filter-Features-Attention"]'
    },
    content: {
      title: 'Фильтр по отметке',
      description: 'Показать только контакты с особыми отметками (внимание).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseCompany-Filter-Features-Own"]' },
    content: {
      title: 'Показать мои',
      description: 'Показать контакты, созданные текущим пользователем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Filter-Company-Btn"]' },
    content: {
      title: 'По компании',
      description: 'Фильтрация списка контактов по конкретной компании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Table-Check"]' },
    content: {
      title: 'Выбор',
      description:
        'Выбор одного или нескольких контактов для массовых действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Table-FIO"]' },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество контакта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Table-Company"]' },
    content: {
      title: 'Компания',
      description: 'Компания, к которой привязан контакт.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Table-Email"]' },
    content: {
      title: 'E-mail',
      description: 'Электронная почта контакта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Table-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип взаимодействия с контактом.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Table-Date"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата добавления контакта в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Table-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск контакта по ФИО.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Buttons-Create"]' },
    content: {
      title: 'Создать',
      description: 'Добавление нового контакта в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseContact-Buttons-Archive"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение выбранных контактов в архив.'
    }
  }
];
