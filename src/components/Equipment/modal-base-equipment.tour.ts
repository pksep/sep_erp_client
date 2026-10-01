import type { TourStep } from '@/stores/onboarding';

/**
 * @title Оборудование
 * @type Modal
 */
export const modalBaseEquipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseEquipment-Main"]' },
    content: {
      title: 'Оборудование',
      description: 'Основные элементы модального окна «Оборудование».'
    }
  }
];
