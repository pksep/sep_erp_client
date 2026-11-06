import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отгруженные заказы
 * @type Страница
 * Общие описания: erp_docs/src/guide/glossary.md и guide/formulas/0001-formulas.md.
 * Действия: складские туры и штатные меню примечания и комплектации.
 */
export const orderComplitTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="OrderComplit-Main"]'
    },
    content: {
      title: 'Отгруженные заказы',
      description: 'Основные элементы страницы «Отгруженные заказы».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplit-Filter-ShipmentDate"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Фильтрует список отгрузок по выбранному периоду дат.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplitTable-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по номеру заказа, артикулу или наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplitTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Примечание',
      description:
        'При клике по троеточию доступно открытие модального окна «Примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplitTable-Column-Element-2"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersDateshipment-3"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Реальная дата отгрузки заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersNumbershipment-4"]'
    },
    content: {
      title: '№ Отгрузки',
      description: 'Номер отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplitTable-Column-Stolbec5-5"]'
    },
    content: {
      title: 'Комплектация',
      description: 'Открывает состав выбранного заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersBuyer-6"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Контрагент, оформивший заказ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersNumberorder-7"]'
    },
    content: {
      title: '№ заказа и дата',
      description: 'Номер заказа и дата его создания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersArticle-8"]'
    },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersName-9"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplit-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать',
      description: 'Печать списка отгруженных заказов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplit-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: 'Выгрузка списка отгруженных заказов в Excel.'
    }
  }
];
