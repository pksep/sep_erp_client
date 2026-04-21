import { TourStep } from '@/stores/onboarding';

export const deficitСbedTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitCbed"]' },
    content: {
      title: 'Дефицит сборочных единиц (СБ)',
      description:
        'Страница показывает текущую потребность предприятия в сборочных единицах. Здесь можно просматривать дефицит и отправлять заказы в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-Filters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказам',
      description:
        'Позволяет отфильтровать сборочные единицы по конкретным заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-Filters-Status"]' },
    content: {
      title: 'Фильтр по статусу',
      description: 'Фильтрует список сборочных единиц по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbed-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-StartButton"]' },
    content: {
      title: 'Запустить в производство',
      description:
        'Создает задание на сборку для выбранных сборочных единиц. Для активации необходимо выбрать позиции в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbed-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Чекбокс для выбора всех отображаемых строк в таблице для массовых действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-HeadRow-Popover"]' },
    content: {
      title: 'Действия',
      description:
        'Меню дополнительных действий. Позволяет просматривать заказы и примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbed-HeadRow-Number"]' },
    content: {
      title: 'Порядковый номер',
      description: 'Порядковый номер сборочной единицы в текущем списке.'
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
        'Полное название сборочной единицы. При нажатии на наименование открывается модальное окно с краткой информацией о сборочной единице.'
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
      description:
        'Дата, когда запланирована фактическая отгрузка сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description:
        'Текущая нехватка сборочных единиц на складе (красным цветом) по отношению к текущим заказам. Рассчитывается как количество за вычетом минимального остатка с добавлением потребности по заказам склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Demand"]' },
    content: {
      title: 'Потребность по заказам',
      description:
        'Количество сборочных единиц, необходимое для выполнения актуальных заказов. Рассчитывается как сумма произведений потребности родителя на его потребность по заказам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description:
        'Фактическое количество сборочных единиц, числящихся на складе в данный момент.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает, обеспечен ли дефицит сборочных единиц заказами. "Заказано" - весь дефицит покрыт. "Не заказано" - заказано меньше, чем требуется.'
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
      title: 'Рекомендуемый',
      description:
        'Стандартый рекомендуемый остаток. Рассчитывается как минимальный остаток, умноженный на три.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbedTable-TimeNorm"]'
    },
    content: {
      title: 'Норма времени на одну единицу',
      description:
        'Норма времени на одну единицу, рассчитанная для всех операций технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-Quantity"]' },
    content: {
      title: 'СВОЕ (Собственное количество)',
      description:
        'Поле для ручного ввода количества сборочных единиц, которое планируется заказать в производство. По умолчанию подставляется рекомендуемое количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbedTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        'Количество сборочных единиц, которое уже заказано в производство и находится в процессе изготовления, но еще не поступило на склад. Рассчитывается как сумма разницы между количеством сборочных единиц в заказах склада и количеством, оприходованным по заказам склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description:
        'Реальный остаток сборочных единиц на складе с учетом всех планируемых отгрузок (минус) и планируемого поступления из производства (плюс).'
    }
  }
];
