import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalHistoryAction-Main"]';

/**
 * @title История изменений
 * @type Modal
 */
export const modalHistoryActionTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'История изменений',
      description:
        'В карточке собраны действия по открытой записи. Для записей со связанной историей доступны фильтры по периоду, сотрудникам и типу записи.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-DateRange"]`
    },
    content: {
      title: 'Период',
      description:
        'Фильтрует по дате и времени выполнения действия за выбранный период.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Filter-Filtr1-1"]`
    },
    content: {
      title: 'Сотрудники',
      description: 'Фильтрует по сотрудникам, выполнившим действия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Filter-Filtr2-2"]`
    },
    content: {
      title: 'Тип сущности',
      description: 'Фильтрует по типу записи, с которой выполнено действие.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Button-Sbrosit-1"]`
    },
    content: {
      title: 'Сбросить',
      description:
        'Снимает выбор сотрудников и типа сущности, возвращает период к текущему дню.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Table"]`
    },
    content: {
      title: 'Таблица изменений',
      description:
        'В каждой строке показано, когда, кем и какое действие было выполнено.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Column-DataIVremya-1"]`
    },
    content: {
      title: 'Дата и время',
      description: 'Дата и время выполнения действия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Column-Sotrudnik-2"]`
    },
    content: {
      title: 'Сотрудник',
      description:
        'Логин сотрудника, выполнившего действие. По нажатию открывается информация о пользователе, если просмотр доступен.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Column-TipSuschnosti-3"]`
    },
    content: {
      title: 'Тип сущности',
      description: 'Тип записи, с которой выполнено действие.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Column-Deistvie-4"]`
    },
    content: {
      title: 'Действие',
      description: 'Описание изменения или другого действия с записью.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalHistoryAction-Button-Zakryt-2"]`
    },
    content: {
      title: 'Закрыть',
      description: 'Закрывает историю изменений.'
    }
  }
];
