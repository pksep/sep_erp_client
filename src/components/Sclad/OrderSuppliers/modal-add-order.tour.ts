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
        'Карточка «Поставщик» открывает страницу заявок на закупку. Остальные карточки открывают заказ склада на сборку, изделие или деталь.'
    }
  }
];
