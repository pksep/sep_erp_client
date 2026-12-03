import type { TourStep } from '@/stores/onboarding';

/**
 * @title Настройки уведомлений
 * @type Страница
 */
export const notificationsSettingsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="NotificationsSettingsPage-Main"]' },
    content: {
      title: 'Настройки уведомлений',
      description:
        'Выберите, о каких событиях в ERP получать уведомления. Настройки относятся к вашей учётной записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="NotificationsSettingsPage-Bases"] [data-tour-id="NotificationAccordion-Header"]'
    },
    content: {
      title: 'Базы',
      description:
        'Уведомления об изделиях, сборочных единицах, деталях и материалах. Нажмите стрелку, чтобы свернуть или раскрыть карточки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="NotificationsSettingsPage-Bases"] [data-tour-id="NotificationAccordion-MasterToggles"]'
    },
    content: {
      title: 'Общие переключатели',
      description:
        'Включают или выключают «Создание», «Обновление», «Удаление» и «Информация» для всех четырёх карточек. Каждый общий переключатель включён, когда соответствующее событие выбрано во всех карточках.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="NotificationsSettingsPage-Bases"] [data-tour-id="NotificationAccordion-Grid"]'
    },
    content: {
      title: 'Переключатели в карточках',
      description:
        'Настраивают уведомления отдельно для каждого вида записей. Например, можно включить «Обновление» для деталей, а для материалов оставить его выключенным.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="NotificationsSettingsPage-Settings"] [data-tour-id="NotificationAccordion-Header"]'
    },
    content: {
      title: 'Настройки',
      description:
        'Уведомления о событиях, связанных с пользователями. Стрелка сворачивает или раскрывает карточку «Пользователь».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="NotificationsSettingsPage-Settings"] [data-tour-id="NotificationAccordion-MasterToggles"]'
    },
    content: {
      title: 'Уведомления о пользователях',
      description:
        'Выберите события, о которых хотите получать уведомления. Переключатели в заголовке и в карточке «Пользователь» меняют одни и те же настройки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="NotificationsSettingsPage-Button-NotificationsUpdate-1"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Применяет выбранные настройки для вашей учётной записи. После успешного сохранения появится подтверждение.'
    }
  }
];
