import { TourStep } from '@/stores/onboarding';

export const deficitizdTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitIzd"]' },
    content: {
      title: 'Дефицит изделий',
      description:
        'Страница показывает текущую потребность предприятия в изделиях. Здесь можно просматривать дефицит и отправлять заказы в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-Filters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказам',
      description:
        'Позволяет отфильтровать изделия по конкретным заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-Filters-Status"]' },
    content: {
      title: 'Фильтр по статусу',
      description: 'Фильтрует список изделий по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzd-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-StartButton"]' },
    content: {
      title: 'Запустить в производство',
      description:
        'Создает задание на сборку для выбранных изделий. Для активации необходимо выбрать позиции в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzd-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Чекбокс для выбора всех отображаемых строк в таблице для массовых действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-HeadRow-Popover"]' },
    content: {
      title: 'Действия',
      description:
        'Меню дополнительных действий. Позволяет просматривать заказы и примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-HeadRow-Number"]' },
    content: {
      title: 'Порядковый номер',
      description: 'Порядковый номер сборочной единицы в текущем списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Уникальное обозначение изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-HeadRow-Article"]' },
    content: {
      title: 'Артикул',
      description: 'Уникальный артикул изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Полное название изделия. При нажатии на наименование открывается модальное окно с краткой информацией об изделии.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-DateReady"]' },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Дата, к которой склад планирует подготовить данное изделие для последующей отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-DateShipment"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата, когда запланирована фактическая отгрузка изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description:
        'Текущая нехватка изделий на складе (красным цветом) по отношению к текущим заказам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Demand"]' },
    content: {
      title: 'Потребность по заказам',
      description:
        'Количество изделий, необходимое для выполнения актуальных заказов. При нажатии открывается модальное окно со списком заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description:
        'Фактическое количество изделий, числящихся на складе в данный момент.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает, обеспечен ли дефицит изделий заказами. "Заказано" - весь дефицит покрыт. "Не заказано" - заказано меньше, чем требуется.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-MinRemaining"]' },
    content: {
      title: 'Минимальный остаток',
      description:
        'Минимальный остаток изделий. Задается пользователем в редакторе изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzdTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый',
      description:
        'Стандартый рекомендуемый остаток. Рассчитывается как минимальный остаток, умноженный на три.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzdTable-TimeNorm"]'
    },
    content: {
      title: 'Норма времени на одну единицу',
      description:
        'Норма времени на одну единицу. Задается пользователем в редакторе изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Quantity"]' },
    content: {
      title: 'СВОЕ (Собственное количество)',
      description:
        'Поле для ручного ввода количества изделий, которое планируется заказать в производство. По умолчанию подставляется рекомендуемое количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzdTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        'Количество изделий, которое уже заказано в производство и находится в процессе изготовления, но еще не поступило на склад. Рассчитывается как сумма разницы между количеством сущностей в заказах склада и оприходованным по заказу склада количеством.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description:
        'Реальный остаток изделий на складе с учетом всех планируемых отгрузок и планируемого поступления из производства. Рассчитывается как сумма заказанного на производстве и количества на складе за вычетом потребности по заказам на отгрузку.'
    }
  }
];
