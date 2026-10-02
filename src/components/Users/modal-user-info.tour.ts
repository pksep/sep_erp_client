import type { TourStep } from '@/stores/onboarding';

/**
 * @title Информация о пользователе
 * @type Modal
 */
export const modalUserInfoTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalUserInfo-Main"]' },
    content: {
      title: 'Информация о пользователе',
      description:
        'Основные элементы модального окна «Информация о пользователе».'
    }
  }
];
