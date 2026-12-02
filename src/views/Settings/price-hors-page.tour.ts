import type { TourStep } from '@/stores/onboarding';

/**
 * @title Стоимость нормо-часа
 * @type Страница
 */
export const priceHorsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="PriceHorsPage-Main"]' },
    content: {
      title: 'Стоимость нормо-часа',
      description: 'На этой странице задают расценку за один нормо-час работы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="PriceHorsTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название настраиваемой расценки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PriceHorsTable-Column-Ed-2"]' },
    content: {
      title: 'Ед',
      description: 'Стоимость указана в рублях.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PriceHorsTable-Column-Znachenie-3"]' },
    content: {
      title: 'Значение',
      description: 'Введите стоимость одного нормо-часа в поле под заголовком.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PriceHorsPage-Button-Sohranit-1"]' },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет новую расценку. Кнопка доступна после изменения значения при наличии права на редактирование.'
    }
  }
];
