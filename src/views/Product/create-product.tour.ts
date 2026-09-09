import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание изделия
 * @type Страница
 */
export const createProductTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CreateProduct-Main"]' },
    content: {
      title: 'Создание изделия',
      description: 'Основные элементы страницы «Создание изделия».'
    }
  }
];
