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
        'В карточке выбирают тип производства: «Металлообработка» или «Сборка».'
    }
  }
];
