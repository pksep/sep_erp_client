import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отметка календаря
 * @type Modal
 */
export const calendarMarkModalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Main"]' },
    content: {
      title: 'Отметка календаря',
      description: 'Основные элементы модального окна «Отметка календаря».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CalendarMarkModal-Button-KopirovatSsylkuNaOtmetku-1"]'
    },
    content: {
      title: 'Копировать ссылку на отметку',
      description: 'Выполняет действие «Копировать ссылку на отметку».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMarkModal-Button-UdalitOtmetku-2"]'
    },
    content: {
      title: 'Удалить отметку',
      description: 'Выполняет действие «Удалить отметку».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMarkModal-Field-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Filter-Filtr2-2"]' },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMarkModal-Field-Primechanie-2"]'
    },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMarkModal-Button-Otmenit-3"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMarkModal-Button-Sohranit-4"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
