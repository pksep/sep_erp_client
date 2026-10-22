import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для страницы Металлообработка
 * @type Страница
 */
export const metalloworkingBaseTour: TourStep[] = [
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
        'Список деталей с разбивкой по операциям и текущему состоянию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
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
      title: 'Конфигурация таблицы',
      description: 'Настройка видимости и позиций колонок таблицы.'
    }
  }
];

export const metalloworkingTableSearchTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  }
];

export const metalloworkingTableFixedTour: TourStep[] = [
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
  }
];

export const metalloworkingColumnTourByField: Partial<
  Record<tablesEnumConfig, TourStep>
> = {
  [tablesEnumConfig.number]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  [tablesEnumConfig.image]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Image"]' },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  [tablesEnumConfig.designation]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  [tablesEnumConfig.name]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  [tablesEnumConfig.startTime]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-StartTime"]'
    },
    content: {
      title: 'Начало работ',
      description:
        'Дата начала работ по первой операции производственного задания.'
    }
  },
  [tablesEnumConfig.calculatedStartTimeDelay]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  },
  [tablesEnumConfig.calculatedCreateTime]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Требуемая дата готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  [tablesEnumConfig.calculateNeedsTime]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Расчётная дата',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля дата плановой готовности на операцию.'
    }
  },
  [tablesEnumConfig.productionDelay]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  [tablesEnumConfig.orderedByProduction]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-OrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Сумма всех "Потребность по ПЗ" на конкретную сущность.'
    }
  },
  [tablesEnumConfig.ordered]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description: 'Заказанное кол-во на склад у производства.'
    }
  },
  [tablesEnumConfig.workpieceParameters]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Workpieces"]'
    },
    content: {
      title: 'Заготовка',
      description: 'Параметры используемой заготовки.'
    }
  },
  [tablesEnumConfig.material]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Material"]'
    },
    content: {
      title: 'Материал',
      description: 'Материал детали.'
    }
  },
  [tablesEnumConfig.timeToProduction]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Time"]' },
    content: {
      title: 'Время',
      description: 'Нормативное время изготовления.'
    }
  },
  [tablesEnumConfig.waste]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Waste"]' },
    content: {
      title: 'Отходы',
      description: 'Расчетный объем отходов.'
    }
  }
};

export const metalloworkingFooterTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ColumnButton"]' },
    content: {
      title: 'Столбцы для печати',
      description: 'Выбор столбцов и запуск печати текущей таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ExcelExportButton"]' },
    content: {
      title: 'Экспорт в Excel',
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

export const metalloworkingTour: TourStep[] = [
  ...metalloworkingBaseTour,
  ...metalloworkingTableSearchTour,
  ...metalloworkingTableFixedTour,
  ...Object.values(metalloworkingColumnTourByField),
  ...metalloworkingFooterTour
].filter((step): step is TourStep => Boolean(step));
