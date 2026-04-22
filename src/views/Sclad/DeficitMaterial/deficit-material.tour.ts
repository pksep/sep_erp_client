import { TourStep } from '@/stores/onboarding';

export const deficitmaterialTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial"]' },
    content: {
      title: 'Дефицит материалов',
      description:
        'Раздел отображает текущую потребность предприятия в материалах для выполнения заказов и производственных заданий.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-Filters-OrderFilter"]'
    },
    content: {
      title: 'Заказы',
      description: 'Фильтр по заказам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-Filters-Status"]' },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка материалов по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-RecourcesRepresintation"]'
    },
    content: {
      title: 'Справочник материалов',
      description: 'Полный перечень материалов, используемых в производстве.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-DeficitMaterialTable"]'
    },
    content: {
      title: 'Таблица дефицитов',
      description:
        'Список материалов с указанием потребности и дефицита с учетом остатков и заказов поставщикам.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Выбор всех отображаемых строк для выполнения массовых операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: список заказов, примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-HeadRow-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в текущем списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Полное наименование материала с возможностью просмотра дополнительной информации.'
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
      description: 'Дата запланированной отгрузки материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Measurement"]' },
    content: {
      title: 'Ед. изм.',
      description: 'Единица измерения материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description: 'Текущая нехватка материалов на складе относительно заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Demand"]' },
    content: {
      title: 'Потребность',
      description: 'Количество материала, необходимое для выполнения заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description: 'Фактическое количество материала на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-TakingAccountEntity"]'
    },
    content: {
      title: 'С учетом прихода',
      description:
        'Количество материала с учетом поступления сборок, изделий и деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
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
      title: 'Рекомендуемый остаток',
      description:
        'Рекомендуемый уровень остатка. Рассчитывается как минимальный остаток, умноженный на три.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Quantity"]' },
    content: {
      title: 'СВОЕ количество',
      description:
        'Поле для ручного ввода планируемого количества к заказу. По умолчанию подставляется рекомендуемое количество'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description: 'Количество материалов, находящихся в заказе у поставщиков.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-DeficitWithProduction"]'
    },
    content: {
      title: 'Дефицит с учетом производства',
      description:
        'Потребность в материалах с учетом производственных процессов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-RealRemaining"]'
    },
    content: {
      title: 'Реальный остаток',
      description:
        'Остаток материалов с учетом планируемых отгрузок и поступлений.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="DeficitMaterial-StartButton"]' },
    content: {
      title: 'Создать заказ',
      description:
        'Создание заказа для выбранных позиций (требуется выбор строк в таблице).'
    }
  }
];
