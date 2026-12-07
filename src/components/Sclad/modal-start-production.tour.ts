import type { TourStep } from '@/stores/onboarding';

/**
 * @title Запустить в производство
 * @type Modal
 */
export const modalStartProductionTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalStartProduction-Main"]'
    },
    content: {
      title: 'Запустить в производство',
      description:
        'Проверьте выбранные позиции, укажите количество и требуемую дату готовности для каждой строки, затем отправьте заказ в производство.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalStartProduction-OrderDate"]'
    },
    content: {
      title: 'Дата заказа',
      description:
        'Дата создания заказа склада. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersDesignation-1"]'
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение сущности, которая будет заказана у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersName-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название сущности для запуска в производство.'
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
        'Укажите дату и время, к которым позиция должна быть готова для склада. Срок задаётся отдельно для каждой строки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersQuantitybycustomerorders-4"]'
    },
    content: {
      title: 'Кол-во по заказам покупателя',
      description: 'Количество позиции, необходимое по заказам покупателей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersRecommendationforordering-5"]'
    },
    content: {
      title: 'Рекомендации к заказу',
      description:
        'Рекомендуемое количество: тройной минимальный остаток плюс количество по заказам покупателей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersMyquantity-6"]'
    },
    content: {
      title: 'Свое кол-во',
      description:
        'Укажите количество для запуска этой позиции в производство. Перед отправкой проверьте значение в каждой строке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalStartProduction-Field-Pole1-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description:
        'Добавьте пояснения к создаваемому заказу склада, например требования к партии или срокам.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Button-StartproductionButtonsCancel-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без запуска заказа в производство.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Button-StartproductionButtonsIntoproduction-2"]'
    },
    content: {
      title: 'В производство',
      description:
        'Создаёт заказ склада на выбранные позиции с указанными количествами и сроками готовности.'
    }
  }
];
