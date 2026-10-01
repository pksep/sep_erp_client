import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление заказа
 * @type Modal
 */
export const modalAddOrderTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddOrder-Main"]' },
    content: {
      title: 'Добавление заказа',
      description: 'Основные элементы модального окна «Добавление заказа».'
    }
  }
];
