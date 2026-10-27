import { StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';
import type { ColumnTourSelectors } from '@/extensions/tour/interface/interface';

/**
 * @title Онлайн табло по ПЗ
 * @type Страница
 */
export const onlineBoardProductionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OnlineBoardProduction-main"]' },
    content: {
      title: 'Онлайн табло по ПЗ',
      description:
        'Страница отображает текущее состояние производственных заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Фильтр по дате',
      description:
        'Фильтр списка по выбранному периоду требуемое время готовности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Фильтр по сотрудникам',
      description: 'Фильтр позиций по выбранным сотрудникам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description: 'Фильтр позиций по типу операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Readiness"]' },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionFilter"]' },
    content: {
      title: 'Фильтр по производственным заданиям',
      description: 'Фильтр данных по выбранным производственным заданиям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Settings"]' },
    content: {
      title: 'Конфигурация таблицы',
      description: 'Настройка видимости и позиций колонок таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-SwitchType"]' },
    content: {
      title: 'Тип производства',
      description: 'Переключение режима между металлообработкой и сборкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступны производственное задание и заказы по изделию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thNumber"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-th-number-order"]'
    },
    content: {
      title: 'Номер ПЗ',
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-th-date"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Плановая дата выполнения ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thImage"]' },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thName"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thType"]' },
    content: {
      title: 'Тип',
      description: 'Тип производственной сущности.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-startTime"]'
    },
    content: {
      title: 'Начало работ',
      description:
        'Начало работ это самая ранняя начало работ на самое раннее производственное задание, на самой первой операции этой сущности.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля дата плановой готовности на операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thWorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, ч',
      description:
        'Начало работ первой операции минус самая поздняя расчётная дата изготовления ребёнка, дефицитного именно для этой комплектации. Без исходных дат отображается прочерк.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thCalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thWarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Сумма всех "Потребность по ПЗ" на конкретную сущность.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thOrderedByAllProduction"]'
    },
    content: {
      title: 'Заказано по всем ПЗ',
      description: 'заказанное по всем ПЗ количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedTotal"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thRendessToComplectation"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOperations"]'
    },
    content: {
      title: 'Операции',
      description: 'Операции технологического процесса сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thExecutionTime"]'
    },
    content: {
      title: 'Время выполнения',
      description:
        'Группа столбцов с временем выполнения на единицу, общим временем и оставшимся временем.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thItemTime"]'
    },
    content: {
      title: 'Время выполнения - 1 шт',
      description: 'Время производства одной операции в формате ч/мин.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thAllTime"]'
    },
    content: {
      title: 'Время выполнения - Все по ПЗ',
      description:
        'Время производства одной операции в формате ч/мин, умноженное на количество заказанного по всем ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thLeftTime"]'
    },
    content: {
      title: 'Время выполнения - Осталось на ПЗ',
      description:
        'Время производства одной операции в формате ч/мин, умноженное на оставшееся по ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-SearchInput"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-PrintButton"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoardProduction-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];

export const onlineBoardProductionColumnTourSelectors: ColumnTourSelectors<tablesEnumConfig> =
  {
    [tablesEnumConfig.number]:
      '[data-tour-id="OperationTableProduction-thNumber"]',
    [tablesEnumConfig.productionTaskId]:
      '[data-tour-id="OperationTableProduction-th-number-order"]',
    [tablesEnumConfig.productionTaskDueDate]:
      '[data-tour-id="OperationTableProduction-th-date"]',
    [tablesEnumConfig.image]:
      '[data-tour-id="OperationTableProduction-thImage"]',
    [tablesEnumConfig.designation]:
      '[data-tour-id="OperationTableProduction-thDesignation"]',
    [tablesEnumConfig.name]: '[data-tour-id="OperationTableProduction-thName"]',
    [tablesEnumConfig.entityType]:
      '[data-tour-id="OperationTableProduction-thType"]',
    [tablesEnumConfig.startTime]:
      '[data-tour-id="OperationTableProduction-startTime"]',
    [tablesEnumConfig.calculatedCreateTime]:
      '[data-tour-id="OperationTableProduction-calculateNeedsTime"]',
    [tablesEnumConfig.calculateNeedsTime]:
      '[data-tour-id="OperationTableProduction-calculatedCreateTime"]',
    [tablesEnumConfig.workStartReadinessDelay]:
      '[data-tour-id="OperationTableProduction-thWorkStartReadinessDelay"]',
    [tablesEnumConfig.calculatedStartTimeDelay]:
      '[data-tour-id="OperationTableProduction-thCalculatedStartTimeDelay"]',
    [tablesEnumConfig.productionDelay]:
      '[data-tour-id="OperationTableProduction-thProductionDelay"]',
    [tablesEnumConfig.warehouseReadinessDate]:
      '[data-tour-id="OperationTableProduction-thWarehouseReadinessDate"]',
    [tablesEnumConfig.deficitByCurrentProductionTask]:
      '[data-tour-id="OperationTableProduction-thOrderedByProduction"]',
    [tablesEnumConfig.deficitByProductionTask]:
      '[data-tour-id="OperationTableProduction-thOrderedByAllProduction"]',
    [tablesEnumConfig.ordered]:
      '[data-tour-id="OperationTableProduction-thOrderedTotal"]',
    [tablesEnumConfig.readyToComplect]:
      '[data-tour-id="OperationTableProduction-thRendessToComplectation"]',
    [tablesEnumConfig.operationList]:
      '[data-tour-id="OperationTableProduction-thOperations"]',
    [tablesEnumConfig.totalTimePerItem]: [
      '[data-tour-id="OperationTableProduction-thExecutionTime"]',
      '[data-tour-id="OperationTableProduction-thItemTime"]'
    ],
    [tablesEnumConfig.totalTime]:
      '[data-tour-id="OperationTableProduction-thAllTime"]',
    [tablesEnumConfig.totalRemainingTime]:
      '[data-tour-id="OperationTableProduction-thLeftTime"]'
  };

export const onlineBoardProductionHeaderServiceTourSelector =
  '[data-tour-id="OperationTableProduction-Popover"]';

export const onlineBoardProductionSearchTourSelector =
  '[data-tour-id="OperationTable-SearchInput"]';

export const onlineBoardProductionFooterTourSelectors = [
  '[data-tour-id="OnlineBoard-PrintButton"]',
  '[data-tour-id="OnlineBoardProduction-ExcelExport"]'
];
