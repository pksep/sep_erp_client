import { StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';
import type { ColumnTourSelectors } from '@/extensions/tour/interface/interface';

export const onlineBoardSearchTourSelector =
  '[data-tour-id="OperationTable-SearchInput"]';

export const onlineBoardHeaderServiceTourSelectors = {
  entityPopover: '[data-tour-id="OperationTable-Popover"]'
};

export const onlineBoardTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-Main"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Страница отображает общее состояние производства. Здесь можно отслеживать ход выполнения заказов.'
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
    attachTo: { element: '[data-tour-id="OnlineBoard-Switch"]' },
    content: {
      title: 'Тип производства',
      description: 'Переключение режима между металлообработкой и сборкой.'
    }
  },
  {
    attachTo: { element: onlineBoardSearchTourSelector },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  {
    attachTo: {
      element: onlineBoardHeaderServiceTourSelectors.entityPopover
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна: заказы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thNumber"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thImage"]' },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thDesignation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thName"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thType"]' },
    content: {
      title: 'Тип',
      description: 'Тип производственной сущности.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thStartTime"]' },
    content: {
      title: 'Начало работ',
      description:
        'Начало работ это самая ранняя дата начала работ на самое раннее производственное задание.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thNeedTime"]' },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thEstimateDate"]' },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля дата плановой готовности на операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thWorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, ч',
      description:
        'Начало работ первой операции минус самая поздняя расчётная дата изготовления ребёнка, дефицитного именно для этой комплектации. Без исходных дат отображается прочерк.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thCalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thWarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Сумма всех "Потребность по ПЗ" на конкретную сущность.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOrdered"]' },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thRendessToComplectation"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations-count"]' },
    content: {
      title: 'Количество операций',
      description: 'Количество операций в технологический процесс.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations"]' },
    content: {
      title: 'Операции',
      description: 'Операции технологического процесса сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thExecutionTime"]'
    },
    content: {
      title: 'Время выполнения',
      description:
        'Группа столбцов с временем выполнения на единицу, общим временем и оставшимся временем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thItemTime"]' },
    content: {
      title: 'Время выполнения - 1 шт',
      description: 'Время производства одной операции в формате ч/мин.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thAllTime"]' },
    content: {
      title: 'Время выполнения - Все',
      description:
        'Время производства одной операции в формате ч/мин, умноженное на количество заказанного на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thLeftTime"]' },
    content: {
      title: 'Время выполнения - Оставшиеся',
      description:
        'Время производства одной операции в формате ч/мин, умноженное на оставшееся количество заказанного на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-PrintButton"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». Выбор запоминается сразу, даже при отмене печати. Для металлообработки и сборки сохраняются отдельные наборы. На печать попадут только выбранные столбцы этой таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Выбор запоминается сразу, отдельно от печати. Файл появится в загрузках.'
    }
  }
];

export const onlineBoardColumnTourSelectors: ColumnTourSelectors<tablesEnumConfig> =
  {
    [tablesEnumConfig.number]: '[data-tour-id="OperationTable-thNumber"]',
    [tablesEnumConfig.image]: '[data-tour-id="OperationTable-thImage"]',
    [tablesEnumConfig.designation]:
      '[data-tour-id="OperationTable-thDesignation"]',
    [tablesEnumConfig.name]: '[data-tour-id="OperationTable-thName"]',
    [tablesEnumConfig.entityType]: '[data-tour-id="OperationTable-thType"]',
    [tablesEnumConfig.startTime]: '[data-tour-id="OperationTable-thStartTime"]',
    [tablesEnumConfig.calculatedCreateTime]:
      '[data-tour-id="OperationTable-thNeedTime"]',
    [tablesEnumConfig.calculateNeedsTime]:
      '[data-tour-id="OperationTable-thEstimateDate"]',
    [tablesEnumConfig.workStartReadinessDelay]:
      '[data-tour-id="OperationTable-thWorkStartReadinessDelay"]',
    [tablesEnumConfig.calculatedStartTimeDelay]:
      '[data-tour-id="OperationTable-thCalculatedStartTimeDelay"]',
    [tablesEnumConfig.productionDelay]:
      '[data-tour-id="OperationTable-thProductionDelay"]',
    [tablesEnumConfig.warehouseReadinessDate]:
      '[data-tour-id="OperationTable-thWarehouseReadinessDate"]',
    [tablesEnumConfig.deficitByProductionTask]:
      '[data-tour-id="OperationTable-thOrderedByProduction"]',
    [tablesEnumConfig.ordered]: '[data-tour-id="OperationTable-thOrdered"]',
    [tablesEnumConfig.readyToComplect]:
      '[data-tour-id="OperationTable-thRendessToComplectation"]',
    [tablesEnumConfig.operationList]:
      '[data-tour-id="OperationTable-thOperations"]',
    [tablesEnumConfig.totalTimePerItem]: [
      '[data-tour-id="OperationTable-thExecutionTime"]',
      '[data-tour-id="OperationTable-thItemTime"]'
    ],
    [tablesEnumConfig.totalTime]: '[data-tour-id="OperationTable-thAllTime"]',
    [tablesEnumConfig.totalRemainingTime]:
      '[data-tour-id="OperationTable-thLeftTime"]'
  };

export const onlineBoardFooterTourSelectors = [
  '[data-tour-id="OnlineBoard-PrintButton"]',
  '[data-tour-id="OnlineBoard-ExcelExport"]'
];
