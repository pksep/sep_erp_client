import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление заказа поставщику
 * @type Modal
 */
export const modalAddProviderOrderSupplyTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddProviderOrderSupply-Main"]' },
    content: {
      title: 'Добавление заказа поставщику',
      description:
        'Основные элементы модального окна «Добавление заказа поставщику».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddProviderOrderSupply-Field-Pole1-1"]'
    },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddProviderOrderSupply-Filter-Postavschik-1"]'
    },
    content: {
      title: 'Поставщик:',
      description: 'Фильтрация данных по значению «Поставщик:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddProviderOrderSupply-Button-Vybrat-1"]'
    },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveryChoosedTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeliveryChoosedTable-Column-Tip-2"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeliveryChoosedTable-Column-Ei-3"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveryChoosedTable-Column-KolVo-4"]'
    },
    content: {
      title: 'Кол-во',
      description: '"Заказано на складе" по текущему ЗС'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveryChoosedTable-Column-SummaRub-5"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="DeliveryChoosedTable-Column-PlaniruemayaDataPrihoda-6"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Планируемая дата прихода для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveryChoosedTable-Column-Primechanie-7"]'
    },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeliveryChoosedTable-Column-Stolbec8-8"]'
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
        '[data-tour-id="DeliveryChoosedTable-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RecourcesTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RecourcesTable-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  }
];
