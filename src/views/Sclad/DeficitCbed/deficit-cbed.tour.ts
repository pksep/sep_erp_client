import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

export const deficitСbedTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitCbed"]' },
    content: {
      title: 'Дефицит сборочных единиц (СБ)',
      description:
        'Раздел отображает текущую потребность предприятия в сборочных единицах и позволяет формировать заказы в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-Filters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-Filters-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Фильтр списка по статусу: "Заказано" — дефицит покрыт, "Не заказано" — дефицит не покрыт.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbed-Filters-Discontinued"]'
    },
    content: {
      title: 'Снято с производства',
      description: 'Фильтр по элементам, которые были сняты с производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbed-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Выбор всех отображаемых строк для выполнения массового запуска в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: список заказов, примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-HeadRow-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сборочной единицы. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-DateReady"]' },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Deficit"]' },
    content: {
      title: 'Общий дефицит',
      description: '"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Demand"]' },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Сумма[("Потребность родителя" * "Потребность по ЗС родителя")]'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Remaining"]' },
    content: {
      title: 'Количество',
      description: 'Количество на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — дефицит не покрыт.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-MinRemaining"]' },
    content: {
      title: 'Минимальный остаток',
      description:
        'Сумма[("Потребность родителя" * "Минимальный остаток родителя")]`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbedTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый остаток',
      description: '"Минимальный остаток" * 3'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbedTable-TimeNorm"]'
    },
    content: {
      title: 'Норма времени',
      description:
        'Норма времени на одну единицу по всем операциям технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Quantity"]' },
    content: {
      title: 'СВОЕ количество',
      description: 'По умолчанию "Рекомендуемое количество".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbedTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description: '"Заказано на складе" + "Кол-во" - "Потребность по ЗС"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-ExcelExport"]' },
    content: {
      title: 'Экспорт в EXCEL',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-StartButton"]' },
    content: {
      title: 'Запустить в производство',
      description:
        'Создание задания на сборку для выбранных позиций (требуется выбор строк в таблице).'
    }
  }
];
