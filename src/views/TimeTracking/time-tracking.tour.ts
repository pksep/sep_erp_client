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
        'В ячейках суммируются фактические минуты. Нажмите на время сотрудника, чтобы справа открыть таблицу его записей за выбранный период: дата, тип, комментарий и время. Нажатие на тип открывает задачу или отметку поверх отчёта. Итоги по дням и за период находятся снизу таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TimeTracking-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Выберите нужные столбцы в стандартной панели. Файл учитывает текущий период и источник времени; готовая книга появится в загрузках.'
    }
  }
];
