import type { TourStep } from '@/stores/onboarding';

/**
 * @title Запуск производства
 * @type Modal
 */
export const modalStartProductionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalStartProduction-Main"]' },
    content: {
      title: 'Запуск производства',
      description: 'Основные элементы модального окна «Запуск производства».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersDesignation-1"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersName-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-DataTrebuemoiGotovnostiSklada-3"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Обязательная дата готовности склада для каждой позиции с количеством от 1. Без даты запуск сопровождается уведомлением и не выполняется.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersQuantitybycustomerorders-4"]'
    },
    content: {
      title: 'Кол-во по заказам покупателя',
      description: 'Кол-во по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersRecommendationforordering-5"]'
    },
    content: {
      title: 'Рекомендации к заказу',
      description: 'Рекомендации к заказу для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersMyquantity-6"]'
    },
    content: {
      title: 'Свое кол-во',
      description: 'Свое кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalStartProduction-Field-Pole1-1"]'
    },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Button-StartproductionButtonsCancel-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие окна без запуска заказа в производство.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Button-StartproductionButtonsIntoproduction-2"]'
    },
    content: {
      title: 'В производство',
      description: 'Запуск выбранного заказа в производство.'
    }
  }
];
