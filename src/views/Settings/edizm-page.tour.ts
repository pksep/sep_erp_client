import type { TourStep } from '@/stores/onboarding';

/**
 * @title Единицы измерения
 * @type Страница
 */
export const edizmPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EdizmPage-Main"]' },
    content: {
      title: 'Единицы измерения',
      description:
        'Справочник единиц измерения ERP. Единицы сгруппированы по типам, например по массе, длине и объёму.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EdizmTable-Column-FullRecord"]' },
    content: {
      title: 'Полная запись',
      description: 'Полное наименование единицы, например «Килограмм».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EdizmTable-Column-ShortRecord"]' },
    content: {
      title: 'Краткая запись',
      description: 'Сокращённое обозначение единицы, например «кг».'
    }
  }
];
