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
        'В карточке выбирают тип заказа поставщику или заказа склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddOrder-Provider"]' },
    content: {
      title: 'Поставщик',
      description:
        'Открывает форму заказа на инструмент, оборудование, технику и инвентарь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddOrder-MaterialProvider"]' },
    content: {
      title: 'Поставщик (Материалы)',
      description:
        'Открывает форму заказа на материалы с прикреплением заявок и распределением позиций по поставщикам.'
    }
  }
];
