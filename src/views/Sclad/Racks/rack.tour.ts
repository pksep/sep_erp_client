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
      description:
        'Список стеллажей склада. Здесь можно выбрать стеллаж, создать новый, открыть редактирование или перенести стеллаж в архив.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="Rack-Main"] [data-tour-id="PaginationTable-Title"]'
    },
    content: {
      title: 'Стеллажи',
      description:
        'Наименование стеллажа с его номером. Прокрутите список вниз, чтобы увидеть остальные стеллажи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="Rack-Main"] [data-tour-id="PaginationTable-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию стеллажа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Rack-Main"] [data-tour-id="PaginationTable-Row"]'
    },
    content: {
      title: 'Выбор стеллажа',
      description:
        'Нажмите на строку, чтобы выбрать стеллаж для редактирования или переноса в архив.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Rack-Button-ViewsButtonsCreate-1"]' },
    content: {
      title: 'Создать',
      description: 'Открывает страницу создания стеллажа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Rack-Button-ViewsButtonsEdit-2"]' },
    content: {
      title: 'Редактировать',
      description: 'Открывает страницу редактирования выбранного стеллажа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Rack-Button-ViewsButtonsArchive-3"]' },
    content: {
      title: 'Архив',
      description: 'Открывает модальное окно переноса стеллажа в архив.'
    }
  }
];
