import type { TourStep } from '@/stores/onboarding';

/**
 * @title Остатки продукции, сборок и деталей на складе
 * @type Страница
 * Описания и расчёты: erp_docs/src/guide/glossary.md и guide/formulas/0001-formulas.md.
 */
export const ostatkPCBDTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="OstatkPCBD-Main"]'
    },
    content: {
      title: 'Остатки продукции, сборок и деталей на складе',
      description:
        'Страница предназначена для контроля остатков изделий, сборочных единиц и деталей на складе. Показывает количество на складе, количество, заказанное у производства, и количество сборочных единиц и деталей в наборах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-product-Title"]'
    },
    content: {
      title: 'Изделия',
      description:
        'Остатки изделий на складе. Выбор строки фильтрует состав в соседних таблицах; двойной клик открывает карточку сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-product-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению, артикулу и наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-product-Column-designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-product-Column-articl"]'
    },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-product-Column-name"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование изделия. По двойному нажатию на строку открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-product-Column-stock"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Кол-во на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-product-Column-plannedArrival"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-cbed-Title"]'
    },
    content: {
      title: 'Сборочные единицы',
      description:
        'Остатки сборочных единиц на складе. Выбор строки фильтрует состав в соседних таблицах; двойной клик открывает карточку сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-cbed-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-cbed-Column-designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-cbed-Column-name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-cbed-Column-stock"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Кол-во на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-cbed-Column-plannedArrival"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-cbed-Column-inKits"]'
    },
    content: {
      title: 'В наборах',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#v-naborah" target="_blank" rel="noopener noreferrer">Количество</a>, уже скомплектованное в наборы родительских сущностей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-detal-Title"]'
    },
    content: {
      title: 'Детали',
      description:
        'Остатки деталей на складе. Двойной клик по строке открывает карточку детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-detal-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-detal-Column-designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-detal-Column-name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-detal-Column-stock"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Кол-во на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-detal-Column-plannedArrival"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OstatkiPCBDTable-detal-Column-inKits"]'
    },
    content: {
      title: 'В наборах',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#v-naborah" target="_blank" rel="noopener noreferrer">Количество</a>, уже скомплектованное в наборы родительских сущностей.'
    }
  }
];
