import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание сборочной единицы
 * @type Страница
 */
export const createCbedTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CreateCbed-Main"]' },
    content: {
      title: 'Создание сборочной единицы',
      description: 'Основные элементы страницы «Создание сборочной единицы».'
    }
  }
];
