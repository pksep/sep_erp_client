import { TourStep } from '@/stores/onboarding';

export const deficitizdTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DeficitIzd"]' },
    content: {
      title: 'Дефицит изделий',
      description:
        'Раздел отображает текущую потребность предприятия в изделиях и позволяет формировать заказы в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-Filters-OrderFilter"]' },
    content: {
      title: 'Заказы',
      description:
        'Фильтр по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-Filters-Status"]' },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка изделий по статусу.'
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
    attachTo: {
      element: '[data-tour-id="DeficitIzd-HeadRow-CheckAllCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Выбор всех отображаемых строк для выполнения массовых операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: список заказов, примечания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-HeadRow-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в текущем списке.'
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
        'Полное наименование изделия с возможностью просмотра дополнительной информации.'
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
      description: 'Дата запланированной отгрузки изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Deficit"]' },
    content: {
      title: 'Дефицит',
      description: 'Текущая нехватка изделий на складе относительно заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Demand"]' },
    content: {
      title: 'Потребность',
      description: 'Количество изделий, необходимое для выполнения заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Remaining"]' },
    content: {
      title: 'Остаток',
      description: 'Фактическое количество изделий на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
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
      title: 'Рекомендуемый остаток',
      description:
        'Рекомендуемый уровень остатка. Рассчитывается как минимальный остаток, умноженный на три.'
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
      title: 'СВОЕ количество',
      description:
        'Поле для ручного ввода планируемого количества к запуску в производство. По умолчанию подставляется рекомендуемое количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzdTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        'Количество в производстве. Рассчитывается как сумма разницы между количеством сущностей в заказах склада и оприходованным по заказу склада количеством.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description:
        'Остаток с учетом планируемых отгрузок и поступлений из производства. Рассчитывается как сумма заказанного на производстве и количества на складе за вычетом потребности по заказам на отгрузку.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="DeficitIzd-StartButton"]' },
    content: {
      title: 'Запустить в производство',
      description:
        'Создание задания на производство для выбранных позиций (требуется выбор строк в таблице).'
    }
  }
];
