import type { TourStep } from '@/stores/onboarding';

/**
 * @title История действий редактора
 * @type Modal
 */
export const modalHistoryActionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalHistoryAction-Main"]' },
    content: {
      title: 'История действий редактора',
      description:
        'Основные элементы модального окна «История действий редактора».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Button-Sbrosit-1"]'
    },
    content: {
      title: 'Сбросить',
      description: 'Выполняет действие «Сбросить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-DataIVremya-1"]'
    },
    content: {
      title: 'Дата и время',
      description: 'Дата и время выполнения действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-Sotrudnik-2"]'
    },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-TipSuschnosti-3"]'
    },
    content: {
      title: 'Тип сущности',
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Column-Deistvie-4"]'
    },
    content: {
      title: 'Действие',
      description: 'Выполненное действие с сущностью.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalHistoryAction-Button-Zakryt-2"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрытие окна.'
    }
  }
];
