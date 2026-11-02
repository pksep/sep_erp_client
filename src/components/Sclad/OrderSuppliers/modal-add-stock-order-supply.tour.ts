import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление складского заказа
 * @type Modal
 */
export const modalAddStockOrderSupplyTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddStockOrderSupply-Main"]' },
    content: {
      title: 'Добавление складского заказа',
      description:
        'Основные элементы модального окна «Добавление складского заказа».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddStockOrderSupply-Button-Vybrat-1"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockChoosedOrderSupplyTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockChoosedOrderSupplyTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockChoosedOrderSupplyTable-Column-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Обязательная дата готовности склада для каждой позиции с количеством от 1. Без даты создание заказа сопровождается уведомлением и не выполняется.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockChoosedOrderSupplyTable-Column-KolVoPoZakazamPokupatelya-3"]'
    },
    content: {
      title: 'Кол-во по заказам покупателя',
      description: 'Кол-во по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockChoosedOrderSupplyTable-Column-RekomendaciyaKZakazu-4"]'
    },
    content: {
      title: 'Рекомендация к заказу',
      description: 'Рекомендация к заказу для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockChoosedOrderSupplyTable-Column-SvoeKolVo-5"]'
    },
    content: {
      title: 'Свое кол-во',
      description: 'Свое кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockChoosedOrderSupplyTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-Element-3"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-Oboznachenie-5"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-Naimenovanie-6"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-NaSklade-7"]'
    },
    content: {
      title: 'На складе',
      description: '"собрано" - "передано на склад"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockOrderSupplyTable-Column-ZakazanoUPokupatelya-8"]'
    },
    content: {
      title: 'Заказано у покупателя',
      description: 'Заказано у покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StockOrderSupplyTable-Column-MinOstatok-9"]'
    },
    content: {
      title: 'Мин. остаток',
      description: 'Мин. остаток для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockOrderSupplyTable-Column-ZakazanoNaSklade-10"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="StockOrderSupplyTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description:
        'Фильтрация данных по значению «Поиск по обозначению и наименованию».'
    }
  }
];
