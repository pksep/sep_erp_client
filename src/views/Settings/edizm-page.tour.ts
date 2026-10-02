import type { TourStep } from '@/stores/onboarding';

/**
 * @title Единицы измерений
 * @type Страница
 */
export const edizmPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EdizmPage-Main"]' },
    content: {
      title: 'Единицы измерений',
      description: 'Основные элементы страницы «Единицы измерений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EdizmTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  }
];
