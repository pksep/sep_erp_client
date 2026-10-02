import type { TourStep } from '@/stores/onboarding';

/**
 * @title Остатки продукции/СЕ/деталей
 * @type Страница
 */
export const ostatkPCBDTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OstatkPCBD-Main"]' },
    content: {
      title: 'Остатки продукции/СЕ/деталей',
      description: 'Основные элементы страницы «Остатки продукции/СЕ/деталей».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OstatkiPCBDTable-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  }
];
