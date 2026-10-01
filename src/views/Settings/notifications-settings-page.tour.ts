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
      description: 'Основные элементы страницы «Настройки уведомлений».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="NotificationsSettingsPage-Button-NotificationsUpdate-1"]'
    },
    content: {
      title: 'notifications.update',
      description: 'Выполняет действие «notifications.update».'
    }
  }
];
