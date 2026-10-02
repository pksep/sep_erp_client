import type { TourStep } from '@/stores/onboarding';

/**
 * @title Выбор типа производства
 * @type Modal
 */
export const modalSelectProductionTypeTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalSelectProductionType-Main"]' },
    content: {
      title: 'Выбор типа производства',
      description:
        'Основные элементы модального окна «Выбор типа производства».'
    }
  }
];
