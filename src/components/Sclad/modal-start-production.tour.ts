import type { TourStep } from '@/stores/onboarding';

/**
 * @title Запустить в производство
 * @type Modal
 */
export const modalStartProductionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalStartProduction-Main"]' },
    content: {
      title: 'Запустить в производство',
      description:
        'В этом окне создают заказ склада на изготовление выбранных позиций.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalStartProduction-OrderDate"]' },
    content: {
      title: 'Дата заказа',
      description:
        'Дата создания заказа склада. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalStartProduction-Complectation"]'
    },
    content: {
      title: 'Комплектация',
      description: 'В таблице собраны выбранные позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersDesignation-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение позиции, выбранной для запуска в производство.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersName-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование позиции, выбранной для запуска в производство.'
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
        'Укажите дату и время, к которым позиция должна быть готова для склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersQuantitybycustomerorders-4"]'
    },
    content: {
      title: 'Кол-во по заказам покупателя',
      description: 'Количество по заказам покупателей для этой позиции.'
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
        'Рекомендуемое количество равно тройному минимальному остатку плюс количество по заказам покупателей.'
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
        'Укажите, сколько единиц нужно запустить в производство. В заказ войдут строки с количеством от одной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalStartProduction-Field-Pole1-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание заказа склада или служебное примечание к нему.'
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
        'Создаёт заказ склада с указанными количеством и сроками готовности. Если потребность изменилась, проверьте обновлённый список и нажмите кнопку ещё раз.'
    }
  }
];
