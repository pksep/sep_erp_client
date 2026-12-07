import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Металлообработка
 * @type Страница
 */
export const metalloworkingBaseTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Metalloworking-Main"]' },
    content: {
      title: 'Металлообработка',
      description:
        'Список деталей в металлообработке. Здесь можно отслеживать сроки изготовления, заказанное количество, исполнителей и расчётное время работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-DetalByOperation"]' },
    content: {
      title: 'Детали по операциям',
      description:
        'Открывает список технологических операций металлообработки для перехода к деталям по выбранной операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        'Фильтрует по выбранным заказам склада или заказам покупателей из задач на отгрузку. <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Подробнее о фильтре</a>.'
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
      description: 'Фильтрует по выбранному исполнителю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-Settings"]' },
    content: {
      title: 'Конфигурация таблицы',
      description: 'Открывает настройку видимости и позиций колонок таблицы.'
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
      description: 'Выбирает все строки текущего списка для действий с ними.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Popover"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Список заказов», «Документы», «Примечание» и «Принадлежность».'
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
      description:
        'Наименование детали. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  [tablesEnumConfig.startTime]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-StartTime"]'
    },
    content: {
      title: 'Начало работ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" rel="noopener noreferrer" class="link">Дата и время</a> начала первой операции изготовления детали.'
    }
  },
  [tablesEnumConfig.workStartReadinessDelay]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-WorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer">Разница</a> между началом первой операции детали и готовностью материалов, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  [tablesEnumConfig.calculatedStartTimeDelay]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Разница</a> между расчётным началом работ и началом работ по детали, в рабочих часах.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  [tablesEnumConfig.calculatedCreateTime]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым должна быть завершена последняя операция изготовления детали. Нажмите на дату, чтобы открыть «Список заказов».'
    }
  },
  [tablesEnumConfig.calculateNeedsTime]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculate-needs-time" target="_blank" rel="noopener noreferrer" class="link">Дата и время</a> окончания последней операции изготовления детали.<br><br>Формула: Начало последней операции + Время её выполнения.<br><br>Расчёт учитывает рабочий календарь оборудования или исполнителя.'
    }
  },
  [tablesEnumConfig.productionDelay]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемым временем готовности и расчётной датой изготовления, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Требуемое время готовности − Расчётная дата изготовления.'
    }
  },
  [tablesEnumConfig.orderedByProduction]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-OrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Суммарное количество детали, заказанное по производственным заданиям.'
    }
  },
  [tablesEnumConfig.ordered]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Ordered"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Количество деталей, заказанное складом у производства и ещё не оприходованное.'
    }
  },
  [tablesEnumConfig.workpieceParameters]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Workpieces"]'
    },
    content: {
      title: 'Параметры заготовки',
      description: 'Размерные параметры заготовки, используемой для детали.'
    }
  },
  [tablesEnumConfig.material]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Material"]'
    },
    content: {
      title: 'Материал',
      description: 'Материал заготовки для детали.'
    }
  },
  [tablesEnumConfig.timeToProduction]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Time"]' },
    content: {
      title: 'Время на изготовление, чч:мм',
      description:
        'Суммарное расчётное время операций металлообработки для количества, заказанного на склад и ещё не оприходованного.'
    }
  },
  [tablesEnumConfig.waste]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Waste"]' },
    content: {
      title: 'Отходы (стружка), кг',
      description:
        'Расчётная масса отходов для заказанного количества деталей. Формула: Отходы на одну деталь × Заказанное количество.'
    }
  }
};

export const metalloworkingFooterTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ColumnButton"]' },
    content: {
      title: 'Столбцы для печати',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ExcelExportButton"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ArchiveButton"]' },
    content: {
      title: 'Архив',
      description:
        'Открывает подтверждение переноса выбранных позиций металлообработки в архив.'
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
