import type { TourStep } from '@/stores/onboarding';

/**
 * @title Учёт времени
 * @type Страница
 */
export const timeTrackingTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Today"]' },
    content: {
      title: 'Сегодня',
      description:
        'Плавно прокрутите таблицу к сегодняшнему дню. Если он вне выбранного периода, откроется текущий месяц. При входе на страницу сегодняшний день показывается автоматически.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Period"]' },
    content: {
      title: 'Период',
      description:
        'Укажите начало и конец периода в календаре. По умолчанию выбран текущий месяц целиком.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Employees"]' },
    content: {
      title: 'Сотрудники',
      description:
        'По умолчанию показаны все доступные сотрудники. Выберите одного или нескольких, чтобы пересчитать итоги по ним.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Filters"]' },
    content: {
      title: 'Источники времени',
      description:
        'Покажите все записи или оставьте только время задач либо результаты работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Table"]' },
    content: {
      title: 'Время по дням',
      description:
        'В ячейках суммируются фактические минуты. Нажмите на сумму, чтобы увидеть исходные записи. Итоги по дням и за период находятся снизу таблицы.'
    }
  }
];
