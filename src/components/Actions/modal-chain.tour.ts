import type { TourStep } from '@/stores/onboarding';

/**
 * @title Цепочка действий
 * @type Modal
 */
export const modalChainTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalChain-Main"]' },
    content: {
      title: 'Цепочка действий',
      description: 'Основные элементы модального окна «Цепочка действий».'
    }
  }
];
