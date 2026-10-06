import type { TourStep } from '@/stores/onboarding';

/**
 * @title Стеллажи
 * @type Страница
 */
export const rackTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Rack-Main"]' },
    content: {
      title: 'Стеллажи',
      description: 'Основные элементы страницы «Стеллажи».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Rack-Button-ViewsButtonsCreate-1"]' },
    content: {
      title: 'Создать',
      description: 'Создание нового стеллажа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Rack-Button-ViewsButtonsEdit-2"]' },
    content: {
      title: 'Редактировать',
      description: 'Редактирование выбранного стеллажа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Rack-Button-ViewsButtonsArchive-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение выбранного стеллажа в архив.'
    }
  }
];
