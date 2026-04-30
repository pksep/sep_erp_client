import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для страницы Металлообработка
 * @type Страница
 */
export const metalloworkingTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Metalloworking-Main"]' },
    content: {
      title: 'Металлообработка',
      description:
        'Раздел предназначен для управления производственными заданиями на этапе металлообработки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-DetalByOperation"]' },
    content: {
      title: 'Детали по операциям',
      description: 'Список деталей с разбивкой по операциям и текущему состоянию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-OrderFilter"]' },
    content: {
      title: 'Заказы',
      description:
        'Фильтр по заказам для отображения связанных производственных заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ParentFilter"]' },
    content: {
      title: 'Родитель',
      description: 'Фильтрация по изделию или узлу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ExecutorFilter"]' },
    content: {
      title: 'Исполнитель',
      description: 'Фильтрация по назначенному исполнителю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-Settings"]' },
    content: {
      title: 'Настройки таблицы',
      description: 'Управление отображением данных таблицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-TotalCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description: 'Выделение всех строк в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Popover"]'
    },
    content: {
      title: 'Действия',
      description: 'Дополнительные операции: заказы, документы, примечания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Image"]' },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемая дата готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля дата плановой готовности на операцию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-OrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Сумма всех "Потребность по ПЗ" на конкретную сущность.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description: 'Заказанное кол-во на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-DateShipment"]'
    },
    content: {
      title: 'Плановая отгрузка',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Workpieces"]'
    },
    content: {
      title: 'Заготовка',
      description: 'Параметры используемой заготовки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Material"]'
    },
    content: {
      title: 'Материал',
      description: 'Материал детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Operation"]'
    },
    content: {
      title: 'Операции',
      description:
        'Информация о предыдущей, текущей и следующей операции технологического процесса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Readiness"]'
    },
    content: {
      title: 'Готовность',
      description: 'Процент выполнения задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Time"]' },
    content: {
      title: 'Время',
      description: 'Нормативное время изготовления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Waste"]' },
    content: {
      title: 'Отходы',
      description: 'Расчетный объем отходов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ColumnButton"]' },
    content: {
      title: 'Столбцы',
      description: 'Настройка отображаемых колонок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-PrintButton"]' },
    content: {
      title: 'Экспорт',
      description: 'Выгрузка данных в Excel.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ArchiveButton"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  }
];
