import { TourStep } from '@/stores/onboarding';

export const deficitdetalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitDetal"]' },
    content: {
      title: 'Дефицит деталей',
      description:
        'Страница показывает текущую потребность предприятия в деталях. Здесь можно просматривать дефицит и отправлять заказы в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-Filters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказам',
      description:
        'Позволяет отфильтровать детали по конкретным заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-Filters-Status"]' },
    content: {
      title: 'Фильтр по статусу',
      description: 'Фильтрует список деталей по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetal-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-StartButton"]' },
    content: {
      title: 'Запустить в производство',
      description:
        'Создает задание на сборку для выбранных деталей. Для активации необходимо выбрать позиции в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetal-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Чекбокс для выбора всех отображаемых строк в таблице для массовых действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-HeadRow-Popover"]' },
    content: {
      title: 'Действия',
      description:
        'Меню дополнительных действий. Позволяет просматривать заказы и примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetal-HeadRow-Number"]' },
    content: {
      title: 'Порядковый номер',
      description: 'Порядковый номер детали в текущем списке.'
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
        'Полное название детали. При нажатии на наименование открывается модальное окно с краткой информацией о детали.'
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
      description:
        'Дата, когда запланирована фактическая отгрузка детали заказчику.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description:
        'Текущая нехватка деталей на складе (красным цветом). Рассчитывается как количество за вычетом минимального остатка с учётом потребности по заказам склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Demand"]' },
    content: {
      title: 'Потребность по заказам покупателя',
      description:
        'Количество деталей, необходимое для выполнения актуальных заказов. Рассчитывается как сумма произведений потребности родителя на его потребность по заказам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description:
        'Фактическое количество деталей на складе, числящихся на складе в данный момент.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="DeficitDetalTable-takingIntoAccountCbedAndProduct"]'
    },
    content: {
      title: 'С учетом прихода сборок и изделий',
      description:
        'Количество деталей с учетом прихода сборок и изделий. Рассчитывается как разница между остатком после прихода и минимальным остатком.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает, обеспечен ли дефицит деталей заказами. "Заказано" - весь дефицит покрыт. "Не заказано" - заказано меньше, чем требуется.'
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
      title: 'Рекомендуемый',
      description:
        'Стандартый рекомендуемый остаток. Рассчитывается как минимальный остаток, умноженный на три.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-CNC"]' },
    content: {
      title: 'ЧПУ',
      description:
        'Отметка в технологическом процессе о том, что деталь изготавливается на ЧПУ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-TimeNorm"]'
    },
    content: {
      title: 'Норма времени на одну единицу',
      description:
        'Норма времени на одну единицу, рассчитанная для всех операций технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-Quantity"]' },
    content: {
      title: 'СВОЕ (Собственное количество)',
      description:
        'Поле для ручного ввода количества деталей, которое планируется заказать в производство. По умолчанию подставляется рекомендуемое количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        'Количество деталей, которое уже заказано в производство и находится в процессе изготовления, но еще не поступило на склад. Рассчитывается как сумма разницы между количеством деталей в заказах склада и уже оприходованным количеством.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitDetalTable-deficitTakingIntoAccount"]'
    },
    content: {
      title: 'Дефицит с учетом произв.',
      description:
        'Дефицит или профицит деталей с учетом тех, что уже заказаны на производстве.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitDetalTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description:
        'Реальный остаток с учетом планируемых отгрузок и планируемого производства. Рассчитывается как сумма заказанного на производстве и количества на складе за вычетом потребности по заказам склада.'
    }
  }
];
