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
      title: 'Заказы',
      description:
        'Фильтр по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-Filters-Status"]' },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка по статусу деталей.'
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
        'Выбор всех отображаемых строк для выполнения массовых операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: список заказов, примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-HeadRow-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в текущем списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Уникальное обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Полное наименование детали с возможностью просмотра дополнительной информации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-DatePlaneReady"]' },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Дата, к которой склад планирует подготовить данную деталь для последующей отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-DatePlane"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата запланированной отгрузки детали заказчику.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description:
        'Текущая нехватка деталей на складе (красным цветом). Рассчитывается как количество деталей за вычетом минимального остатка с учётом потребности по заказам склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Demand"]' },
    content: {
      title: 'Потребность',
      description:
        'Количество, необходимое для выполнения заказов. Рассчитывается как сумма произведений потребности родителя на его потребность по заказам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description: 'Фактическое количество деталей на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="DeficitDetalTable-takingIntoAccountCbedAndProduct"]'
    },
    content: {
      title: 'С учетом прихода',
      description:
        'Количество деталей с учетом поступлений. Рассчитывается как разница между остатком после прихода и минимальным остатком.'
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
        'Минимальный остаток деталей. Рассчитывается как сумма произведений потребности родителя на его минимальный остаток.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый остаток',
      description:
        'Рекомендуемый уровень остатка. Рассчитывается как минимальный остаток, умноженный на три.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-CNC"]' },
    content: {
      title: 'ЧПУ',
      description:
        'Наличие отметки в технологическом процессе о выполнении детали на ЧПУ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-TimeNorm"]'
    },
    content: {
      title: 'Норма времени',
      description:
        'Норма времени на одну единицу по всем операциям технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Quantity"]' },
    content: {
      title: 'СВОЕ количество',
      description:
        'Поле для ручного ввода планируемого количества к запуску в производство. По умолчанию подставляется рекомендуемое количество.'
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
        'Дефицит или профицит с учетом уже запущенных в производство деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description:
        'Остаток с учетом планируемых отгрузок и производства. Рассчитывается как сумма заказанного на производстве и количества на складе за вычетом потребности по заказам склада.'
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
