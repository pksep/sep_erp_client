import { TourStep } from '@/stores/onboarding';

export const deficitdetalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitDetal"]' },
    content: {
      title: 'Дефицит деталей',
      description:
        'Раздел отображает текущую потребность предприятия в деталях и позволяет формировать заказы в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-Filters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        'Фильтр по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-Filters-Status"]' },
    content: {
      title: 'Фильтр по статусу',
      description:
        'Фильтр списка по статусу: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetal-Filters-Discontinued"]'
    },
    content: {
      title: 'Снято с производства',
      description:
        'Переключатель сохраняет в адресной строке признак отображения деталей, снятых с производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetal-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Выбор всех отображаемых строк для выполнения массового запуска в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: список заказов, примечания, технологический процесс.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-HeadRow-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-DatePlaneReady"]' },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-DatePlane"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Deficit"]' },
    content: {
      title: 'Общий дефицит',
      description: '"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Demand"]' },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Сумма[("Потребность родителя" * "Потребность по ЗС родителя")]'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Remaining"]' },
    content: {
      title: 'Количество',
      description: 'Количество деталей на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="DeficitDetalTable-takingIntoAccountCbedAndProduct"]'
    },
    content: {
      title: 'С учетом прихода сборок и изделий',
      description: '"Остаток с учетом прихода" - "Минимальный остаток"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-MinRemaining"]' },
    content: {
      title: 'Минимальный остаток',
      description:
        'Сумма[("Потребность родителя" * "Минимальный остаток родителя")]'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый остаток',
      description: '"Минимальный остаток" * 3'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-CNC"]' },
    content: {
      title: 'ЧПУ',
      description: 'Есть ли в ТП пометка, что деталь делается с ЧПУ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-TimeNorm"]'
    },
    content: {
      title: 'Норма времени на одну единицу',
      description: 'Стандартная формула времени для всех операций ТП сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Quantity"]' },
    content: {
      title: 'СВОЕ количество',
      description: 'По умолчанию "Рекомендуемое количество".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        'Сумма["Кол-во сущностей на заказ" - "Оприходованное по заказу кол-во"]'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-deficitTakingIntoAccount"]'
    },
    content: {
      title: 'Дефицит с учетом производства',
      description:
        '"Количество на складе" + "Количество деталей, заказанных на производство" - "Дефицит"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток с учетом планируемых отгрузок и производства',
      description: '"Заказано на производстве" + "Кол-во" - "Потребность по ЗС"'
    }
  },

  {
    attachTo: { element: '[data-tour-id="DeficitDetal-StartButton"]' },
    content: {
      title: 'Запустить в производство',
      description:
        'Создание задания на производство для выбранных позиций (требуется выбор строк в таблице).'
    }
  }
];
