import type { TourStep } from '@/stores/onboarding';

/**
 * @title Встреча календаря
 * @type Modal
 */
export const calendarMeetingModalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Main"]' },
    content: {
      title: 'Создание встречи',
      description:
        'В карточке новой встречи задают дату, время и участников. Для сохранения нужна ссылка на звонок.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Edit"]' },
    content: {
      title: 'Встреча',
      description:
        'В карточке отображаются дата, время, участники и ссылка на звонок.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-CopyMeetingLink"]'
    },
    content: {
      title: 'Копировать ссылку на встречу',
      description: 'Копирует ссылку на встречу.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Archive"]' },
    content: {
      title: 'Архивировать встречу',
      description: 'Удаляет встречу из календаря.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Name"]' },
    content: {
      title: 'Наименование встречи',
      description: 'Название, под которым встреча отображается в календаре.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Date"]' },
    content: {
      title: 'Дата',
      description: 'День, на который запланирована встреча.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Time"]' },
    content: {
      title: 'Время',
      description:
        'Время начала и окончания встречи. Начало должно быть не позже окончания.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-ClearTime"]' },
    content: {
      title: 'Очистить время',
      description: 'Сбрасывает время начала и окончания встречи.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Participants"]' },
    content: {
      title: 'Участники',
      description:
        'Сотрудники, приглашённые на встречу. В списке доступен поиск по имени.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-CopyCallLink"]' },
    content: {
      title: 'Копировать ссылку на звонок',
      description: 'Копирует ссылку на звонок.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-CallLink"]' },
    content: {
      title: 'Ссылка на звонок',
      description: 'Адрес для подключения к звонку.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: {
      element: '[data-tour-id="CalendarMeetingModal-GenerateCallLink"]'
    },
    content: {
      title: 'Сгенерировать ссылку',
      description: 'Создаёт ссылку на звонок в SEP:ЧАТ и заполняет поле.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Description"]' },
    content: {
      title: 'Описание встречи',
      description: 'Описание встречи или служебное примечание к ней.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Create"]' },
    content: {
      title: 'Создать',
      description: 'Добавляет встречу в календарь.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  },
  {
    attachTo: { element: '[data-tour-id="CalendarMeetingModal-Save"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения встречи.'
    },
    options: { overlay: { padding: 2, borderRadius: 4 } }
  }
];
