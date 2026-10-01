import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание стеллажа
 * @type Страница
 */
export const createRackTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CreateRack-Main"]' },
    content: {
      title: 'Создание стеллажа',
      description: 'Основные элементы страницы «Создание стеллажа».'
    }
  }
];
