import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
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
    attachTo: { element: '[data-tour-id="ConsumptionSclad-Filter-DateRange"]' },
    content: {
      title: 'Фильтр по дате',
      description:
        'Выбор диапазона дат. Позволяет просмотреть расходы со склада за конкретный период.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionSclad-Filter-Zakazchik-1"]'
    },
    content: {
      title: 'Фильтр по заказчику',
      description:
        'Позволяет просмотреть расходы по заказчику: склад или покупатель.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ConsumptionScladTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию.'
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
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-Data-4"]'
    },
    content: {
      title: 'Дата',
      description: 'Дата формирования накладной.'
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
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие «Расход со склада, заказ».'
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
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionScladTable-Column-KolVo-10"]'
    },
    content: {
      title: 'Количество',
      description: 'Отгружено на склад или по задаче на отгрузку.'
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
    attachTo: { element: '[data-tour-id="ConsumptionSclad-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ConsumptionSclad-Button-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: `${tourActionDescriptions.exportWithColumns} В файл попадут расходы по текущим фильтрам.`
    }
  }
];
