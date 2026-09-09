import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание детали
 * @type Страница
 */
export const addDetalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="AddDetal-Main"]' },
    content: {
      title: 'Создание детали',
      description: 'Основные элементы страницы «Создание детали».'
    }
  }
];
