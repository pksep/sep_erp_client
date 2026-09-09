import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование сборочной единицы
 * @type Страница
 */
export const editCbedTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditCbed-Main"]' },
    content: {
      title: 'Редактирование сборочной единицы',
      description:
        'Основные элементы страницы «Редактирование сборочной единицы».'
    }
  }
];
