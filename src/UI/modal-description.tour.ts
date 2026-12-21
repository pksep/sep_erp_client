import type { TourStep } from '@/stores/onboarding';

/**
 * @title Примечание
 * @type Modal
 */
export const modalDescriptionTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalDescription-Main"]'
    },
    content: {
      title: 'Примечание',
      description:
        'В карточке показано примечание к выбранной позиции или заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDescription-Text"]'
    },
    content: {
      title: 'Текст примечания',
      description:
        'Содержит пояснения к выбранной позиции или заказу. Текст доступен только для чтения.'
    }
  }
];
