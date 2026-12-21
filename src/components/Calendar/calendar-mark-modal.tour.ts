import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отметка календаря
 * @type Modal
 */
export const calendarMarkModalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Main"]' },
    content: {
      title: 'Отметка',
      description:
        'В карточке отметки оформляют отпуска, больничные и другие изменения в рабочем графике сотрудников.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-CopyLink"]' },
    content: {
      title: 'Копировать ссылку на отметку',
      description: 'Копирует ссылку на отметку.'
    },
    options: { overlay: { padding: 3 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Archive"]' },
    content: {
      title: 'Архивировать отметку',
      description: 'Удаляет отметку из календаря.'
    },
    options: { overlay: { padding: 3 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Название, под которым отметка отображается в календаре.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Type"]' },
    content: {
      title: 'Тип',
      description: 'Вид отметки, например отпуск или сокращённый день.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Participants"]' },
    content: {
      title: 'Участники',
      description: 'Сотрудники, для которых отметка отображается в календаре.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Dates"]' },
    content: {
      title: 'Дата',
      description: 'Период действия отметки, включая даты начала и окончания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Note"]' },
    content: {
      title: 'Примечание',
      description: 'Описание отметки или служебное примечание к ней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Create"]' },
    content: {
      title: 'Создать',
      description:
        'Добавляет отметку в календарь. Для создания нужны наименование, тип, участники и даты.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMarkModal-Save"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения отметки и закрывает окно.'
    }
  }
];
