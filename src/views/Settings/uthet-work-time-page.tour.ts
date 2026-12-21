import type { TourStep } from '@/stores/onboarding';

/**
 * @title Учет времени
 * @type Страница
 */
export const uthetWorkTimePageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="UthetWorkTimePage-Main"]' },
    content: {
      title: 'Учет времени',
      description: 'Основные элементы страницы «Учет времени».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UthetWorkTimeTable-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UthetWorkTimeTable-Column-UthetworktimeTableHeaders-2"]'
    },
    content: {
      title: 'Месяц',
      description: 'Месяц, за который рассчитано рабочее время.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UthetWorkTimeTable-Column-UthetworktimeTableHeadersCountworkday-3"]'
    },
    content: {
      title: 'Кол-во рабочих дней',
      description: 'Кол-во рабочих дней для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UthetWorkTimeTable-Column-UthetworktimeTableHeadersWorkhours-4"]'
    },
    content: {
      title: 'Рабочие часы',
      description: 'Рабочие часы для текущей записи.'
    }
  }
];
