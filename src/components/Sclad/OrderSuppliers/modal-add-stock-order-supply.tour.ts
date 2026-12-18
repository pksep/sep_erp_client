import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание заказа на сборку
 * @type Modal
 */
export const modalAddStockOrderSupplyTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalAddStockOrderSupply-Main"]'
    },
    content: {
      title: 'Создание заказа на сборку',
      description:
        'В карточке создают заказ склада на изготовление выбранных позиций и указывают их количество.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор позиций',
      description:
        'Флажки отмечают позиции для включения в заказ. Флажок в заголовке отмечает все доступные строки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступны: «Список заказов».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-Element-3"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-Oboznachenie-5"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-Naimenovanie-6"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-NaSklade-7"]'
    },
    content: {
      title: 'На складе',
      description: 'Текущий складской остаток позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-ZakazanoUPokupatelya-8"]'
    },
    content: {
      title: 'Заказано у покупателя',
      description: 'Количество позиции по заказам покупателей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-MinOstatok-9"]'
    },
    content: {
      title: 'Мин. остаток',
      description:
        'Минимальное количество, которое требуется поддерживать на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockOrderSupplyTable-Column-ZakazanoNaSklade-10"]'
    },
    content: {
      title: 'Заказано на складе',
      description: 'Количество позиции, уже заказанное складом у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="ModalAddStockOrderSupply-Button-Vybrat-1"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Переносит отмеченные строки в таблицу «Выбранные позиции».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockChoosedOrderSupplyTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение позиции, включённой в заказ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockChoosedOrderSupplyTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование выбранной позиции. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockChoosedOrderSupplyTable-Column-KolVoPoZakazamPokupatelya-3"]'
    },
    content: {
      title: 'Кол-во по заказам покупателя',
      description: 'Количество выбранной позиции по заказам покупателей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockChoosedOrderSupplyTable-Column-RekomendaciyaKZakazu-4"]'
    },
    content: {
      title: 'Рекомендация к заказу',
      description:
        'Рекомендуемое количество: тройной минимальный остаток плюс количество по заказам покупателей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockChoosedOrderSupplyTable-Column-SvoeKolVo-5"]'
    },
    content: {
      title: 'Свое кол-во',
      description: 'Количество позиции для создаваемого заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="StockChoosedOrderSupplyTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Удаление позиции',
      description: 'Убирает строку из списка выбранных позиций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="ModalAddStockOrderSupply-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание заказа склада или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="TemplateModalOrderSuppliers-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает форму без создания заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="TemplateModalOrderSuppliers-Button-VProizvodstvo-2"]'
    },
    content: {
      title: 'В производство',
      description:
        'Создаёт заказ склада на выбранные позиции с указанными количествами.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddStockOrderSupply-Main"] [data-tour-id="TemplateModalOrderSuppliers-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printUnavailable
    }
  }
];
