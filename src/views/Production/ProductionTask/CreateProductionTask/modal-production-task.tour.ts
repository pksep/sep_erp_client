import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственное задание
 * @type Modal
 */
export const modalProductionTaskTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalProductionTask-Main"]' },
    content: {
      title: 'Производственное задание',
      description:
        'Основные элементы модального окна «Производственное задание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProductionTask-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProductionTask-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProductionTask-Button-Dobavit-2"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskTable-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thPZNumber"]' },
    content: {
      title: 'Номер ПЗ',
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDateCreate"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thType"]' },
    content: {
      title: 'ПЗ на Сборку /МО',
      description: 'ПЗ на Сборку /МО для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTaskTable-thDueDate"]'
    },
    content: {
      title: 'Дата выполнения',
      description: 'Плановая дата завершения производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDescription"]' },
    content: {
      title: 'Описание',
      description: 'Описание для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thStatus"]' },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTaskTable-Search"]'
    },
    content: {
      title: 'Поиск по обозначению, наименованию и номеру ПЗ',
      description:
        'Фильтрация данных по значению «Поиск по обозначению, наименованию и номеру ПЗ».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DueCalendar-Button-Net-1"]' },
    content: {
      title: 'Нет',
      description: 'Выполняет действие «Нет».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DueCalendar-Button-Da-2"]' },
    content: {
      title: 'Да',
      description: 'Выполняет действие «Да».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SelectStatus-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FilterStatus-Filter-Status-1"]' },
    content: {
      title: 'Статус:',
      description: 'Фильтрация списка изделий по статусу.'
    }
  }
];
