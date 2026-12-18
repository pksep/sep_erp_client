import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заказ (редактирование)
 * @type Modal
 */
export const modalWorkerTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalWorker-Main"]'
    },
    content: {
      title: 'Заказ (редактирование)',
      description:
        'В карточке можно изменить количество в позициях заказа склада и примечание, а также перенести выбранные позиции или весь заказ в архив.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalWorker-Date"]'
    },
    content: {
      title: 'Дата заказа',
      description:
        'Дата создания заказа склада. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalWorker-Number"]'
    },
    content: {
      title: '№ заказа',
      description:
        'Номер редактируемого заказа склада. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Filter-PoiskPoNomeruZakaza-1"]'
    },
    content: {
      title: 'Поиск по номеру заказа',
      description:
        'Поиск по номеру заказа склада или номеру позиции. Номер заказа и номер позиции можно указать через подчёркивание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор позиций',
      description:
        'Флажки отмечают позиции для переноса в архив. Флажок в заголовке отмечает все доступные позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumber-2"]'
    },
    content: {
      title: '№ заказа',
      description: 'Номер заказа склада, к которому относится позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersDesignation-3"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности в заказе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersName-4"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название сущности в заказе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersStatus-5"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущее состояние выполнения позиции заказа склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumberdone-6"]'
    },
    content: {
      title: 'Кол-во сделанных',
      description: 'Количество позиции, уже изготовленное по этому заказу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumberinorder-7"]'
    },
    content: {
      title: 'Кол-во в задании',
      description:
        'Количество позиции в заказе. Новое значение применяется после сохранения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="ModalWorker-Field-VvediteOpisaniePrimechanie-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание заказа склада или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="ModalWorker-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения внесённых изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="ModalWorker-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет изменённые количества, примечание и изменения состава заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorker-Main"] [data-tour-id="ModalWorker-Button-Arhiv-3"]'
    },
    content: {
      title: 'Архив',
      description:
        'Открывает подтверждение переноса выбранных позиций в архив. Если выбраны все активные позиции, предлагается перенести в архив весь заказ.'
    }
  }
];
