import type { TourStep } from '@/stores/onboarding';

/**
 * @title Склад
 * @type Страница
 */
export const scladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Sclad-Main"]' },
    content: {
      title: 'Склад',
      description: 'Основные элементы страницы «Склад».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  }
];
