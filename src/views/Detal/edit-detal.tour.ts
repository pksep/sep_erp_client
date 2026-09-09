import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование детали
 * @type Страница
 */
export const editDetalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditDetal-Main"]' },
    content: {
      title: 'Редактирование детали',
      description: 'Основные элементы страницы «Редактирование детали».'
    }
  }
];
