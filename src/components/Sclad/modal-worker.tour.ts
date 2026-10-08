import type { TourStep } from '@/stores/onboarding';

/**
 * @title Рабочий/исполнитель
 * @type Modal
 */
export const modalWorkerTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalWorker-Main"]' },
    content: {
      title: 'Рабочий/исполнитель',
      description: 'Основные элементы модального окна «Рабочий/исполнитель».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalWorker-Field-VvediteOpisaniePrimechanie-1"]'
    },
    content: {
      title: 'Введите описание/примечание',
      description: 'Поле «Введите описание/примечание».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorker-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorker-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorker-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderItems-Column-Stolbec1-1"]'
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
        '[data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumber-2"]'
    },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersDesignation-3"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersName-4"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersStatus-5"]'
    },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumberdone-6"]'
    },
    content: {
      title: 'Кол-во сделанных',
      description: 'Кол-во сделанных для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderItems-Column-StockorderComplecttableHeadersNumberinorder-7"]'
    },
    content: {
      title: 'Кол-во в задании',
      description: 'Кол-во в задании для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderItems-Filter-PoiskPoNomeruZakaza-1"]'
    },
    content: {
      title: 'Поиск по номеру заказа',
      description: 'Фильтрация данных по значению «Поиск по номеру заказа».'
    }
  }
];
