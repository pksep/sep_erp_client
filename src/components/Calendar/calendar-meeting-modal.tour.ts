import type { TourStep } from '@/stores/onboarding';

/**
 * @title Встреча календаря
 * @type Modal
 */
export const calendarMeetingModalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Main"]' },
    content: {
      title: 'Встреча календаря',
      description: 'Основные элементы модального окна «Встреча календаря».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CalendarMeetingModal-Button-KopirovatSsylkuNaVstrechu-1"]'
    },
    content: {
      title: 'Копировать ссылку на встречу',
      description: 'Выполняет действие «Копировать ссылку на встречу».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-Button-UdalitVstrechu-2"]'
    },
    content: {
      title: 'Удалить встречу',
      description: 'Выполняет действие «Удалить встречу».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CalendarMeetingModal-Field-NaimenovanieVstrechi-1"]'
    },
    content: {
      title: 'Наименование встречи',
      description: 'Поле «Наименование встречи».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-Button-OchistitVremya-3"]'
    },
    content: {
      title: 'Очистить время',
      description: 'Выполняет действие «Очистить время».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CalendarMeetingModal-Button-KopirovatSsylkuNaZvonok-4"]'
    },
    content: {
      title: 'Копировать ссылку на звонок',
      description: 'Выполняет действие «Копировать ссылку на звонок».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-Field-VstavteSsylku-2"]'
    },
    content: {
      title: 'Ссылка на звонок',
      description: 'Адрес страницы, на которую ведёт ссылка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-Field-OpisanieVstrechi-3"]'
    },
    content: {
      title: 'Описание встречи',
      description: 'Поле «Описание встречи».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-Button-Otmenit-5"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-Button-Sohranit-6"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
