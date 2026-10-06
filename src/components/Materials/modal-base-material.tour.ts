import type { TourStep } from '@/stores/onboarding';

/**
 * @title Материал
 * @type Modal
 */
export const modalBaseMaterialTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseMaterial-Main"]' },
    content: {
      title: 'Материал',
      description: 'Основные элементы модального окна «Материал».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialTableList-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  }
];
