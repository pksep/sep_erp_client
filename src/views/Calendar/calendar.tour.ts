import type { TourStep } from '@/stores/onboarding';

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
    attachTo: { element: '[data-tour-id="Calendar-Create"]' },
    content: {
      title: 'Создание события',
      description:
        'Создавайте встречи и отметки. Если подключена интеграция с SEP:Проекты, здесь также можно добавить задачу проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Calendar-Navigation"]' },
    content: {
      title: 'Навигация по календарю',
      description:
        'Кнопка «Сегодня» возвращает к текущей дате, а стрелки рядом переключают день, неделю, месяц или год — в зависимости от выбранного режима.'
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
    attachTo: { element: '[data-tour-id="Calendar-ProjectFilter"]' },
    content: {
      title: 'Фильтр по проекту',
      description:
        'Выберите проект, чтобы оставить в календаре только связанные с ним задачи. Значение «Все» показывает события всех проектов.'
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
