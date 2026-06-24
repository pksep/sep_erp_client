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
      description:
        'Фильтр списка по статусу: "Заказано" — дефицит покрыт, "Не заказано" — дефицит не покрыт.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-RecourcesRepresintation"]'
    },
    content: {
      title: 'База материалов',
      description: 'База материалов, используемых в производстве.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-DeficitMaterialTable"]'
    },
    content: {
      title: 'Таблица дефицита материалов',
      description:
        'Список материалов с указанием потребности и дефицита с учетом остатков и заказов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterial-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Выбор всех отображаемых строк для массового создания заказа.'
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
      description: 'Порядковый номер строки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование материала. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-DateReady"]' },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Самая ранняя планируемая дата прихода материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-DateShipment"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-InKit"]' },
    content: {
      title: 'В наборах',
      description: 'Количество материала, зарезервированного в наборах.'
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
      title: 'Общий дефицит',
      description: '"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Demand"]' },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Сумма[("Потребность родителя" * "Потребность по ЗС родителя")]'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description: 'Количество материала на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-TakingAccountEntity"]'
    },
    content: {
      title: 'С учетом прихода',
      description: ''
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — дефицит не покрыт.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-MinRemaining"]' },
    content: {
      title: 'Минимальный остаток',
      description:
        'Сумма[("Потребность родителя" * "Минимальный остаток родителя")]'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый остаток',
      description: '"Минимальный остаток" * 3'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitMaterialTable-Quantity"]' },
    content: {
      title: 'СВОЕ количество',
      description: 'По умолчанию "Рекомендуемое количество"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description:
        'Сумма["Кол-во сущностей по заказам поставщика" - "Оприходованное по заказу кол-во"]'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-DeficitWithProduction"]'
    },
    content: {
      title: 'Дефицит с учетом прихода',
      description:
        '"Количество на складе" + "Количество деталей, заказанных на производство" - "Дефицит"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitMaterialTable-RealRemaining"]'
    },
    content: {
      title: 'Реальный остаток',
      description:
        '"Заказано на складе" + "Кол-во" - "Потребность по заказам склада"'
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
