import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование изделия
 * @type Страница
 */
export const editProductTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditProduct-Main"]' },
    content: {
      title: 'Редактирование изделия',
      description: 'Основные элементы страницы «Редактирование изделия».'
    }
  }
];
