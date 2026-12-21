import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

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
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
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
      description: 'Порядковый номер строки в таблице.'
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
        'Наименование изделия. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-DateReady"]' },
    content: {
      title: 'Дата требуемой готовности склада',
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
      title: 'Потребность по заказам покупателя',
      description:
        'Суммарное количество изделий, оставшееся к отгрузке по заказам покупателей.'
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
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — дефицит не покрыт.'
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
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DeficitIzdTable-RealRemaining"]' },
    content: {
      title: 'Реальный остаток',
      description: '"Заказано на складе" + "Кол-во" - "Потребность по ЗО"'
    }
  },

  {
    attachTo: { element: '[data-tour-id="DeficitIzd-ExcelExport"]' },
    content: {
      title: 'Экспорт в EXCEL',
      description: tourActionDescriptions.exportWithColumns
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
