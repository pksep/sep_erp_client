import type { TourStep } from '@/stores/onboarding';

/**
 * @title Расход со склада
 * @type Страница
 */
export const consumptionScladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ConsumptionSclad-Main"]' },
    content: {
      title: 'Расход со склада',
      description: 'Основные элементы страницы «Расход со склада».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionSclad-Filter-Zakazchik-1"]'
    },
    content: {
      title: 'Заказчик:',
      description: 'Компания-покупатель или склад.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ConsumptionSclad-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Nakladnye-1"]'
    },
    content: {
      title: 'Накладные',
      description: 'Накладные для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ConsumptionScladTable-Column-InformaciyaOZakaze-2"]'
    },
    content: {
      title: 'Информация о заказе',
      description: 'Информация о заказе для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Element-3"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Data-4"]'
    },
    content: {
      title: 'Дата',
      description: 'Дата и время загрузки файла в систему.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Osnovanie-5"]'
    },
    content: {
      title: 'Основание',
      description: 'Документ, являющийся основанием для создания задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Zakaza-7"]'
    },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-TipSuschnosti-8"]'
    },
    content: {
      title: 'Тип сущности',
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Naimenovanie-9"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-KolVo-10"]'
    },
    content: {
      title: 'Кол-во',
      description: 'отгруженно на склад по ЗП кол-во'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Zakazchik-11"]'
    },
    content: {
      title: 'Заказчик',
      description: 'Компания-покупатель или склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ConsumptionScladTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description:
        'Фильтрация данных по значению «Поиск по обозначению и наименованию».'
    }
  }
];
