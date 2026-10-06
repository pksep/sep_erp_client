import type { TourStep } from '@/stores/onboarding';

/**
 * @title Дефицит на складе
 * @type Страница
 */
export const diffSkladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DiffSklad-Main"]' },
    content: {
      title: 'Дефицит на складе',
      description: 'Основные элементы страницы «Дефицит на складе».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DiffSklad-Button-Obnovit-1"]' },
    content: {
      title: 'Обновить',
      description: 'Выполняет действие «Обновить».'
    }
  }
];
