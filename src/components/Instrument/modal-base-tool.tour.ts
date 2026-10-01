import type { TourStep } from '@/stores/onboarding';

/**
 * @title Инструмент/оснастка
 * @type Modal
 */
export const modalBaseToolTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseTool-Main"]' },
    content: {
      title: 'Инструмент/оснастка',
      description: 'Основные элементы модального окна «Инструмент/оснастка».'
    }
  }
];
