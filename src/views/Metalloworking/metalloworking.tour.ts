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
      description:
        'Отображает список деталей с разбивкой по технологическим операциям и их текущему состоянию.'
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
      description:
        'Фильтрация по изделию или узлу, в состав которого входит деталь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ExecutorFilter"]' },
    content: {
      title: 'Исполнитель',
      description: 'Фильтрация заданий по назначенному исполнителю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-Settings"]' },
    content: {
      title: 'Настройки таблицы',
      description: 'Управление отображением данных в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-TotalCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description: 'Выделение всех строк в текущем списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Popover"]'
    },
    content: {
      title: 'Действия',
      description:
        'Доступ к дополнительным операциям: заказы, документы, примечания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Image"]' },
    content: {
      title: 'Изображение',
      description:
        'Превью чертежа или изображения детали с возможностью увеличения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Уникальный идентификатор детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Название детали с доступом к карточке с полной информацией.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемая готовность',
      description:
        'Плановая дата и время завершения изготовления по производственному плану.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата',
      description: 'Прогнозируемая дата завершения с учетом текущего прогресса.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-OrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Количество деталей, запланированное к изготовлению по заданию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description: 'Общее количество деталей в производстве.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-DateShipment"]'
    },
    content: {
      title: 'Плановая отгрузка',
      description: 'Дата, к которой продукция должна быть отгружена.'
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
      description: 'Материал, из которого изготавливается деталь.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Operation"]'
    },
    content: {
      title: 'Операции',
      description:
        'Перечень технологических операций с возможностью контроля статусов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Readiness"]'
    },
    content: {
      title: 'Готовность',
      description: 'Процент выполнения производственного задания.'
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
      description: 'Расчетный объем отходов в процессе обработки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ColumnButton"]' },
    content: {
      title: 'Столбцы',
      description: 'Настройка отображаемых колонок таблицы.'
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
