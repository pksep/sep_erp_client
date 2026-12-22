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
      description:
        'В карточке выбирают, какой заказ создать: заказ поставщику или заказ склада на сборку, изделие либо деталь.'
    }
  }
];
