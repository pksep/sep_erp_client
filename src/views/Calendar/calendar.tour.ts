import type { TourStep } from '@/stores/onboarding';

/**
 * @title Календарь
 * @type Страница
 */
export const calendarTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Calendar-Workspace"]' },
    content: {
      title: 'Календарь',
      description:
        'В календаре собраны встречи, отметки и задачи из SEP:Проекты. Верхняя панель управляет периодом и видом календаря, рабочая область показывает события.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-CurrentPeriod"]' },
    content: {
      title: 'Текущий период',
      description:
        'Заголовок показывает выбранный месяц и год. В годовом режиме здесь отображается выбранный год.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-Create"]' },
    content: {
      title: 'Создание события',
      description:
        'Открывает создание встречи или отметки. При подключённой интеграции с SEP:Проекты доступно создание задачи проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-Today"]' },
    content: {
      title: 'Переход к сегодняшнему дню',
      description:
        'Кнопка «Сегодня» возвращает календарь к текущей дате, сохраняя выбранный режим отображения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-PreviousPeriod"]' },
    content: {
      title: 'Предыдущий период',
      description:
        'Открывает предыдущий день, неделю, месяц или год в зависимости от выбранного представления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-NextPeriod"]' },
    content: {
      title: 'Следующий период',
      description:
        'Открывает следующий день, неделю, месяц или год в зависимости от выбранного представления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-ViewMode"]' },
    content: {
      title: 'Режим отображения',
      description:
        'Переключает дневное, недельное, месячное и годовое представления календаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-UserFilter"]' },
    content: {
      title: 'Сотрудники',
      description:
        'Фильтрует по одному или нескольким выбранным сотрудникам. Фильтр доступен администратору, список выбранных сотрудников виден при наведении.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-Grid"]' },
    content: {
      title: 'События календаря',
      description:
        'По нажатию на встречу, отметку или задачу открывается подробная информация. Вид и расположение событий зависят от выбранного представления.'
    }
  }
];
