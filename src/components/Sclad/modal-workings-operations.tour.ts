import type { TourStep } from '@/stores/onboarding';

/**
 * @title Рабочие операции
 * @type Modal
 */
export const modalWorkingsOperationsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalWorkingsOperations-Main"]' },
    content: {
      title: 'Рабочие операции',
      description: 'Основные элементы модального окна «Рабочие операции».'
    }
  }
];
