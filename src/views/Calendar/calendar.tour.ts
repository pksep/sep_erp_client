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
        'В календаре собраны встречи, отметки и задачи из SEP:Проекты. Верхняя панель позволяет менять период и отбирать события.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-CurrentPeriod"]' },
    content: {
      title: 'Текущий период',
      description:
        'Показывает месяц и год выбранной даты. В режиме «Год» отображается только год.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-Create"]' },
    content: {
      title: 'Создать',
      description: 'Открывает окно выбора типа события.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-Today"]' },
    content: {
      title: 'Сегодня',
      description: 'Возвращает календарь к текущей дате в выбранном виде.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-PreviousPeriod"]' },
    content: {
      title: 'Предыдущий период',
      description:
        'Открывает предыдущий день, неделю, месяц или год в зависимости от выбранного представления.'
    },
    options: { overlay: { padding: 0, borderRadius: 5 } }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-NextPeriod"]' },
    content: {
      title: 'Следующий период',
      description:
        'Открывает следующий день, неделю, месяц или год в зависимости от выбранного представления.'
    },
    options: { overlay: { padding: 0, borderRadius: 5 } }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-ViewMode"]' },
    content: {
      title: 'Вид календаря',
      description:
        'Переключает виды «День», «Неделя», «Месяц» и «Год». Вид также меняется прокруткой с зажатой клавишей Ctrl.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-ProjectFilter"]' },
    content: {
      title: 'Проект',
      description:
        'Фильтрует по выбранному проекту. Отметки отображаются независимо от проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-UserFilter"]' },
    content: {
      title: 'Сотрудник',
      description:
        'Фильтрует по выбранным сотрудникам, которые указаны владельцами или участниками событий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-TimeGrid"]' },
    content: {
      title: 'Расписание на день или неделю',
      description:
        'По нажатию на встречу или отметку открывается её карточка. Свободная ячейка задаёт дату новой встречи или отметки, а для встречи — ещё и время.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-MonthGrid"]' },
    content: {
      title: 'События месяца',
      description:
        'По нажатию на встречу или отметку открывается её карточка. При нажатии на свободное место дата подставляется в новую встречу или отметку.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-YearGrid"]' },
    content: {
      title: 'События года',
      description:
        'Точка отмечает дни с событиями. По нажатию на такой день открывается список событий, а по нажатию на свободный день — выбор типа нового события.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  }
];
