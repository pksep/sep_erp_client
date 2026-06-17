import { StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';
import { DOCUMENTATION_URL } from '@/utils/constants/env';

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
      title: 'Фильтр по заказам',
      description: `<a class="link" href="${DOCUMENTATION_URL}/erp_docs/guide/formulas/0001-formulas.html#единые-расчетные-и-плановые-поля" target="_blank">Фильтр позиций</a> по выбранным заказам.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description: `<a class="link" href="${DOCUMENTATION_URL}/erp_docs/guide/formulas/0001-formulas.html#единые-расчетные-и-плановые-поля" target="_blank">Фильтр по родительским</a> изделиям, сборкам или деталям.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionFilter"]' },
    content: {
      title: 'Фильтр по производственным заданиям',
      description: `Фильтр данных по выбранным <a class="link" href="${DOCUMENTATION_URL}/erp_docs/guide/formulas/0001-formulas.html#единые-расчетные-и-плановые-поля" target="_blank">производственным заданиям.</a>`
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
        'При клике по троеточию доступно открытие модального окна: производственные задания.'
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
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-Prodoction-Popover"]'
    },
    content: {
      title: 'Меню действия (ПЗ)',
      description:
        'При клике по троеточию доступно открытие модального окна: заказы.'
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
      description: 'Требуемая дата готовности – Расчётная дата изготовления.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thChildrenCalculateNeedsTime"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка начала работ',
      description: 'Начало работ - готовность к комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thWarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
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
      description: 'Общее кол-во по всем активным ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedTotal"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Сумма["Кол-во сущностей на ЗС" - "Оприходованное по ЗС кол-во"].'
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
      element: '[data-tour-id="OperationTableProduction-thOperations-count"]'
    },
    content: {
      title: 'Количество операций',
      description: 'Количество операций в технологический процесс.'
    }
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
      description: 'Печать текущего табло.'
    }
  }
];

export const onlineBoardProductionColumnTourSelectors: Partial<
  Record<tablesEnumConfig, string>
> = {
  [tablesEnumConfig.number]:
    '[data-tour-id="OperationTableProduction-thNumber"]',
  [tablesEnumConfig.productionTaskId]:
    '[data-tour-id="OperationTableProduction-th-number-order"]',
  [tablesEnumConfig.productionTaskDueDate]:
    '[data-tour-id="OperationTableProduction-th-date"]',
  [tablesEnumConfig.image]: '[data-tour-id="OperationTableProduction-thImage"]',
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
  [tablesEnumConfig.childrenCalculateNeedsTime]:
    '[data-tour-id="OperationTableProduction-thChildrenCalculateNeedsTime"]',
  [tablesEnumConfig.startTimeDelay]:
    '[data-tour-id="OperationTableProduction-thStartTimeDelay"]',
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
  [tablesEnumConfig.operationsLength]:
    '[data-tour-id="OperationTableProduction-thOperations-count"]',
  [tablesEnumConfig.operationList]:
    '[data-tour-id="OperationTableProduction-thOperations"]',
  [tablesEnumConfig.totalTimePerItem]:
    '[data-tour-id="OperationTableProduction-thItemTime"]',
  [tablesEnumConfig.totalTime]:
    '[data-tour-id="OperationTableProduction-thAllTime"]',
  [tablesEnumConfig.totalRemainingTime]:
    '[data-tour-id="OperationTableProduction-thLeftTime"]'
};

export const onlineBoardProductionHeaderServiceTourSelectors = {
  detailPopover: '[data-tour-id="OperationTableProduction-Prodoction-Popover"]',
  productionPopover: '[data-tour-id="OperationTableProduction-Popover"]'
} as const;

export const onlineBoardProductionSearchTourSelector =
  '[data-tour-id="OperationTable-SearchInput"]';

export const onlineBoardProductionTaskColumnKeys: tablesEnumConfig[] = [
  tablesEnumConfig.number,
  tablesEnumConfig.productionTaskId,
  tablesEnumConfig.productionTaskDueDate
];

export const onlineBoardProductionFooterTourSelectors = [
  '[data-tour-id="OnlineBoard-PrintButton"]'
];
