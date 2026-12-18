import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="NotificationModal-Main"]';

/**
 * @title Уведомления
 * @type Modal
 */
export const notificationModalTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Уведомления',
      description:
        'В карточке собраны уведомления о событиях в ERP и связанных изменениях.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="NotificationModal-List"]`
    },
    content: {
      title: 'Список уведомлений',
      description:
        'Непрочитанные уведомления расположены перед прочитанными. Более ранние записи появляются при прокрутке списка.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="NotificationModal-Empty"]`
    },
    content: {
      title: 'Уведомлений пока нет',
      description: 'Список уведомлений пуст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="NotificationModal-Message"]`
    },
    content: {
      title: 'Уведомление',
      description:
        'В уведомлении показаны автор, дата, событие и его подробности. Ссылки в тексте открывают связанные карточки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="NotificationMessage-Expand"]`
    },
    content: {
      title: 'Развернуть уведомление',
      description:
        'Раскрывает подробности длинного уведомления или сворачивает их.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="NotificationMessage-MarkRead"]`
    },
    content: {
      title: 'Отметить прочитанным',
      description: 'Отмечает одно уведомление прочитанным.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="NotificationModal-Button-Zakryt-1"]`
    },
    content: {
      title: 'Закрыть',
      description: 'Закрывает список уведомлений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="NotificationModal-Button-ReadAll"]`
    },
    content: {
      title: 'Прочитать все',
      description:
        'Отмечает все непрочитанные уведомления прочитанными, включая записи за пределами видимого списка.'
    }
  }
];
