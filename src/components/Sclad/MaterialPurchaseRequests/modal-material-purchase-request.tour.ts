import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заявка на закупку
 * @type Modal
 */
export const modalMaterialPurchaseRequestTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-Main"]'
    },
    content: {
      title: 'Заявка на закупку',
      description:
        'Укажите количество для каждого материала. В таблице показаны поставщики из карточки материала и их цены за единицу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Export"]' },
    content: {
      title: 'Скачать Excel',
      description:
        'Выгружает таблицу материалов и поставщиков. При выборе поставщика выгружает его материалы и историю их поставок.'
    }
  }
];
