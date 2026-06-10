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
    attachTo: { element: '[data-tour-id="DeficitIzd-Filters-Discontinued"]' },
    content: {
      title: 'Снято с производства',
      description: 'Фильтр по элементам, которые были сняты с производства.'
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
        'Выбор всех отображаемых строк для выполнения массового запуска в производство.'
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
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzd-HeadRow-Article"]' },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование изделие. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-DateReady"]' },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-DateShipment"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Deficit"]' },
    content: {
      title: 'Общий дефицит',
      description: '"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Demand"]' },
    content: {
      title: 'Потребность по заказам на отгрузку',
      description: 'Сумма["Заказанное кол-во по ЗО"]'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Remaining"]' },
    content: {
      title: 'Количество',
      description: 'Количество на складе.'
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
      description: 'Задается в редакторе изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzdTable-RecommendedRemaining"]'
    },
    content: {
      title: 'Рекомендуемый остаток',
      description: '"Минимальный остаток" * 3'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzdTable-TimeNorm"]'
    },
    content: {
      title: 'Норма времени на одну единицу',
      description:
        'Задается в редакторе изделия в поле "Норма времени на сборку".'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-Quantity"]' },
    content: {
      title: 'СВОЕ количество',
      description: 'По умолчанию "Рекомендуемое количество"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="DeficitIzdTable-OrderByProduction"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        '"Кол-во сущностей на заказ" - "Оприходованное по заказу кол-во"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description: '"Заказано на производстве" + "Кол-во" - "Потребность по ЗО"'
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
