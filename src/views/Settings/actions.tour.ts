import type { TourStep } from '@/stores/onboarding';

/**
 * @title История действий
 * @type Страница
 */
export const actionsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Actions-Main"]' },
    content: {
      title: 'История действий',
      description: 'Основные элементы страницы «История действий».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Filter-Sotrudniki-1"]' },
    content: {
      title: 'Сотрудники:',
      description: 'Фильтрация по одному или нескольким сотрудникам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Filter-Filtr2-2"]' },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Button-Sbrosit-1"]' },
    content: {
      title: 'Сбросить',
      description: 'Выполняет действие «Сбросить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-DataIVremya-2"]' },
    content: {
      title: 'Дата и время',
      description: 'Дата и время выполнения действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-Sotrudnik-3"]' },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableAction-Column-TipSuschnosti-4"]'
    },
    content: {
      title: 'Тип сущности',
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableAction-Column-IdentifikatorSuschnosti-5"]'
    },
    content: {
      title: 'Идентификатор сущности',
      description: 'Уникальный идентификатор сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-Deistvie-6"]' },
    content: {
      title: 'Действие',
      description: 'Выполненное действие с сущностью.'
    }
  }
];
