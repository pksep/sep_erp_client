import type { TourStep } from '@/stores/onboarding';

/**
 * @title Учёт времени
 * @type Страница
 */
export const timeTrackingTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Period"]' },
    content: {
      title: 'Период',
      description:
        'Выберите 1, 2 или 4 недели. Стрелки переключают период, «Сегодня» возвращает к текущей неделе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Filters"]' },
    content: {
      title: 'Сотрудники и источники',
      description:
        'Найдите сотрудника по имени или табельному номеру. Можно оставить только записи задач или результаты работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Table"]' },
    content: {
      title: 'Время по дням',
      description:
        'В ячейках суммируются фактические минуты. Нажмите на сумму, чтобы увидеть исходные записи. Задачи учитываются по дате записи времени, отметки по дате выполнения.'
    }
  }
];
