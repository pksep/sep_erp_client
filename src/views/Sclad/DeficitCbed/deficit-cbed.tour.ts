import { TourStep } from '@/stores/onboarding';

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
      title: 'Заказы',
      description:
        'Фильтр по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-Filters-Status"]' },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка по статусу сборочных единиц.'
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
        'Выбор всех отображаемых строк для выполнения групповых операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: список заказов, примечания, технологический процесс.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-HeadRow-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Уникальное обозначение сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Полное наименование сборочной единицы с возможностью просмотра дополнительной информации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-DateReady"]' },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Дата, к которой склад планирует подготовить данную сборочную единицу для последующей отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-DateShipment"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата запланированной отгрузки сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description:
        'Текущая нехватка на складе относительно заказов. Рассчитывается как количество за вычетом минимального остатка с добавлением потребности по заказам склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Demand"]' },
    content: {
      title: 'Потребность',
      description:
        'Требуемое количество для выполнения заказов. Рассчитывается как сумма произведений потребности родителя на его потребность по заказам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description: 'Фактическое количество на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-MinRemaining"]' },
    content: {
      title: 'Минимальный остаток',
      description:
        'Минимальный остаток сборочной единицы. Рассчитывается как сумма произведений потребности родителя на его минимальный остаток.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbedTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый остаток',
      description:
        'Рекомендуемый уровень остатка. Рассчитывается как минимальный остаток, умноженный на три.'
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
      description:
        'Поле для ручного ввода планируемого количества к запуску в производство. По умолчанию подставляется рекомендуемое количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbedTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        'Количество в производстве. Рассчитывается как сумма разницы между количеством сборочных единиц в заказах склада и количеством, оприходованным по заказам склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description:
        'Остаток с учетом планируемых отгрузок и поступлений из производства.'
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
