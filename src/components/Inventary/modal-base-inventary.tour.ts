import type { TourStep } from '@/stores/onboarding';

/**
 * @title Техника и инвентарь
 * @type Modal
 */
export const modalBaseInventaryTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseInventary-Main"]' },
    content: {
      title: 'Техника и инвентарь',
      description: 'Основные элементы модального окна «Техника и инвентарь».'
    }
  }
];
