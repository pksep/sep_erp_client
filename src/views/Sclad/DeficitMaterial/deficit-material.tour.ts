import { TourStep } from '@/stores/onboarding';

export const deficitmaterialTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial"]' },
    content: {
      title: 'Дефицит материалов',
      description:
        'Страница показывает текущую потребность предприятия в материалах для выполнения текущих заказов и производственных заданий.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-Filters-OrderFilter"]'
    },
    content: {
      title: 'Фильтр по заказам',
      description:
        'Позволяет отфильтровать материалы по конкретным заказам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-Filters-Status"]' },
    content: {
      title: 'Фильтр по статусу',
      description: 'Фильтрует список материалов по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-RecourcesRepresintation"]'
    },
    content: {
      title: 'Справочник материалов',
      description: 'Полный справочник материалов, используемых на производстве.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-DeficitMaterialTable"]'
    },
    content: {
      title: 'Таблица дефицитов',
      description:
        'Список требуемых материалов с указанием дефицита. Расчет учитывает общую потребность, остатки на складе и уже оформленные заказы поставщикам'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-StartButton"]' },
    content: {
      title: 'Создать заказ',
      description:
        'Создает заказ для выбранных материалов. Для активации необходимо выбрать позиции в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Чекбокс для выбора всех отображаемых строк в таблице для массовых действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-HeadRow-Popover"]' },
    content: {
      title: 'Действия',
      description:
        'Меню дополнительных действий. Позволяет просматривать заказы и примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-HeadRow-Number"]' },
    content: {
      title: 'Порядковый номер',
      description: 'Порядковый номер материала в текущем списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Полное название материала. При нажатии на наименование открывается модальное окно с краткой информацией о материале.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-DateReady"]' },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Дата, к которой склад планирует подготовить данный материал для последующей отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-DateShipment"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата, когда запланирована фактическая отгрузка материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Measurement"]' },
    content: {
      title: 'Единица измерения',
      description: 'Единица измерения материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description:
        'Текущая нехватка материалов на складе (красным цветом) по отношению к текущим заказам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Demand"]' },
    content: {
      title: 'Потребность по заказам',
      description:
        'Количество материала, необходимое для выполнения актуальных заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description: 'Фактическое количество материала на складе в данный момент.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-TakingAccountEntity"]'
    },
    content: {
      title: 'С учетом прихода сборок, изделий и деталей',
      description:
        'Количество материала с учетом прихода сборок, изделий и деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает, обеспечен ли дефицит материалов заказами. "Заказано" - весь дефицит покрыт. "Не заказано" - заказано меньше, чем требуется.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-MinRemaining"]' },
    content: {
      title: 'Минимальный остаток',
      description: 'Минимальный остаток материалов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый',
      description:
        'Стандартый рекомендуемый остаток. Рассчитывается как минимальный остаток, умноженный на три.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Quantity"]' },
    content: {
      title: 'СВОЕ (Собственное количество)',
      description:
        'Поле для ручного ввода количества материалов, которое планируется заказать. По умолчанию подставляется рекомендуемое количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description:
        'Количество материалов, которое уже заказано, но еще не поступило на склад.'
    }
  },

  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-DeficitWithProduction"]'
    },
    content: {
      title: 'Дефицит с учетом производства',
      description: 'Количество требуемых материалов с учетом производства'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-RealRemaining"]'
    },
    content: {
      title: 'Реальный остаток',
      description:
        'Реальный остаток материалов на складе с учетом всех планируемых отгрузок и планируемого поступления из производства.'
    }
  }
];
