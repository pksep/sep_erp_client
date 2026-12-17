import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание события
 * @type Modal
 */
export const calendarCreateTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CalendarCreate-Main"]' },
    content: {
      title: 'Создание события',
      description: 'В этом окне определяется тип нового события календаря.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarCreate-Task"]' },
    content: {
      title: 'Задача в SEP:Проекты',
      description:
        'Открывает форму создания задачи в выбранном проекте. Если доступен только один проект, он используется автоматически.'
    },
    options: { overlay: { padding: 0 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarCreate-Meeting"]' },
    content: {
      title: 'Встреча в SEP:ЧАТ',
      description: 'Открывает форму создания встречи.'
    },
    options: { overlay: { padding: 0 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarCreate-Mark"]' },
    content: {
      title: 'Отметка',
      description:
        'Открывает форму создания отметки. Действие доступно администратору.'
    },
    options: { overlay: { padding: 0 } }
  }
];
