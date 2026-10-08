import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отгруженные заказы
 * @type Страница
 */
export const orderComplitTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OrderComplit-Main"]' },
    content: {
      title: 'Отгруженные заказы',
      description: 'Основные элементы страницы «Отгруженные заказы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderComplit-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplitTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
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
      description: 'Дата фактической отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersNumbershipment-4"]'
    },
    content: {
      title: '№ Отгрузки',
      description: '№ Отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderComplitTable-Column-Stolbec5-5"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersBuyer-6"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Отбор задач по выбранному покупателю.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersNumberorder-7"]'
    },
    content: {
      title: '№ заказа и дата',
      description: '№ заказа и дата для текущей записи.'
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
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersName-9"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderComplitTable-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  }
];
