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
        'Здесь собраны встречи, отметки и задачи из SEP:Проекты. Используйте панель сверху для управления календарём, а рабочую область — для просмотра событий.'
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
        'Создавайте встречи и отметки. Если подключена интеграция с SEP:Проекты, здесь также можно добавить задачу проекта.'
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
        'Переходите к предыдущему дню, неделе, месяцу или году — период зависит от выбранного режима отображения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-NextPeriod"]' },
    content: {
      title: 'Следующий период',
      description:
        'Переходите к следующему дню, неделе, месяцу или году — период зависит от выбранного режима отображения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-ViewMode"]' },
    content: {
      title: 'Режим отображения',
      description:
        'Переключайтесь между дневным, недельным, месячным и годовым представлением календаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-UserFilter"]' },
    content: {
      title: 'Сотрудники',
      description:
        'Выберите одного или нескольких сотрудников, чтобы показать связанные с ними события. Фильтр доступен администратору; выбранные сотрудники отображаются в подсказке при наведении.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-Grid"]' },
    content: {
      title: 'События календаря',
      description:
        'Нажмите на встречу, отметку или задачу, чтобы открыть подробную информацию. Вид и расположение событий зависят от выбранного режима.'
    }
  }
];
