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
      description:
        'Фильтрация списка по статусу: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitCbed-Filters-Discontinued"]'
    },
    content: {
      title: 'Снято с производства',
      description:
        'Переключатель сохраняет в адресной строке признак отображения позиций, снятых с производства.'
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
      description: 'Порядковый номер в списке.'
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
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-DateShipment"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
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
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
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
      title: 'Заказано на производстве',
      description:
        '"Кол-во сущностей на заказ" - "Оприходованное по заказу кол-во"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitCbedTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description: '"Заказано на производстве" + "Кол-во" - "Потребность по ЗС"'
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
