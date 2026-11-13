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
        'Фильтрует по дате записи времени и дате выполнения отметки. Укажите начало и конец периода. По умолчанию выбран текущий месяц целиком.'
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
    attachTo: { element: '[data-tour-id="TimeTracking-AddTime"]' },
    content: {
      title: 'Добавить время',
      description:
        'Создайте запись без задачи: выберите сотрудника, длительность и комментарий. По умолчанию выбран текущий пользователь. Запись учитывается в сегодняшней дате и в разделе «Все записи».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-Filters"]' },
    content: {
      title: 'Источники времени',
      description:
        'Фильтрует по источнику времени. Все записи включают задачи, результаты работ и самостоятельное время. Можно оставить только задачи или результаты работ.'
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
