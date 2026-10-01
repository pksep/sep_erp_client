import type { TourStep } from '@/stores/onboarding';

/**
 * @title Приход на склад
 * @type Modal
 */
export const modalComingTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalComing-Main"]' },
    content: {
      title: 'Приход на склад',
      description: 'Основные элементы модального окна «Приход на склад».'
    }
  }
];
