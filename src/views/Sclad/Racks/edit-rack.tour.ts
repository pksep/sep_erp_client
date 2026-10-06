import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование стеллажа
 * @type Страница
 */
export const editRackTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditRack-Main"]' },
    content: {
      title: 'Редактирование стеллажа',
      description: 'Основные элементы страницы «Редактирование стеллажа».'
    }
  }
];
