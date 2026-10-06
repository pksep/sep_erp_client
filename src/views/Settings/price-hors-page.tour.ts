import type { TourStep } from '@/stores/onboarding';

/**
 * @title Стоимость норма-часа
 * @type Страница
 */
export const priceHorsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="PriceHorsPage-Main"]' },
    content: {
      title: 'Стоимость норма-часа',
      description: 'Основные элементы страницы «Стоимость норма-часа».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PriceHorsPage-Button-Sohranit-1"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="PriceHorsTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PriceHorsTable-Column-Ed-2"]' },
    content: {
      title: 'Ед',
      description: 'Ед для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PriceHorsTable-Column-Znachenie-3"]' },
    content: {
      title: 'Значение',
      description: 'Значение для текущей записи.'
    }
  }
];
