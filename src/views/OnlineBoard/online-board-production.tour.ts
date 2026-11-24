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
        'Таблица изготовления деталей, сборочных единиц и изделий по производственным заданиям. Здесь можно отслеживать сроки готовности, заказанное по каждому ПЗ количество, выполнение операций и оставшееся время работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Фильтрует по дате требуемой готовности детали за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Фильтр по сотрудникам',
      description: 'Фильтрует по выбранным сотрудникам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-AssemblyType"]' },
    content: {
      title: 'Тип',
      description:
        'Фильтрует по типу позиции: «Сборка» или «Изделие». «Все» показывает оба типа.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description: 'Фильтрует по выбранным типам технологических операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Readiness"]' },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Фильтрует по готовности к комплектации: оставляет сборочные единицы и изделия, для которых можно скомплектовать хотя бы один набор.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        'Фильтрует по выбранным заказам склада или заказам покупателей из задач на отгрузку. <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Подробнее о фильтре</a>.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрует по выбранным родительским изделиям, сборочным единицам или деталям: показывает необходимые для них комплектующие. <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">Подробнее о фильтре</a>.'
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
      description: 'Открывает настройку видимости и позиций колонок таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-SwitchType"]' },
    content: {
      title: 'Тип производства',
      description:
        'Переключает таблицу между металлообработкой деталей и сборкой сборочных единиц и изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Производственные задания» и «Список заказов».'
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
      description: 'Изображение детали, сборочной единицы или изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали, сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thName"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали, сборочной единицы или изделия. Нажмите на название, чтобы открыть карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thType"]' },
    content: {
      title: 'Тип',
      description: 'Тип позиции: СБ — сборочная единица, ИЗД — изделие.'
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
        'Дата и время начала первой операции изготовления детали, сборочной единицы или изделия по ПЗ текущей строки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым должна быть завершена последняя операция изготовления детали, сборочной единицы или изделия по ПЗ текущей строки. Нажмите на дату, чтобы открыть «Список заказов».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Расчётная дата и время завершения последней операции изготовления детали, сборочной единицы или изделия по ПЗ текущей строки с учётом рабочего календаря.'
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
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer">Разница</a> между началом первой операции по текущему ПЗ и готовностью комплектующих или материалов, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемым временем готовности и расчётной датой изготовления по текущему ПЗ, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Требуемое время готовности − Расчётная дата изготовления.'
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
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Разница</a> между расчётным началом работ и началом первой операции по текущему ПЗ, в рабочих часах.<br><br>Формула: Расчётное начало работ − Начало работ.'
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
        'Дата, к которой деталь, сборочная единица или изделие должны быть готовы для передачи на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Количество детали, сборочной единицы или изделия, заказанное по ПЗ текущей строки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thOrderedByAllProduction"]'
    },
    content: {
      title: 'Заказано по всем ПЗ',
      description:
        'Суммарное количество детали, сборочной единицы или изделия, заказанное по всем производственным заданиям.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedTotal"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">Количество</a> деталей, сборочных единиц или изделий, заказанное складом у производства и ещё не оприходованное.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProduction-thRendessToComplectation"]'
    },
    content: {
      title: 'Готово к комплектации',
      description:
        'Количество сборочных единиц или изделий, для которых уже можно скомплектовать наборы по ПЗ текущей строки из доступных комплектующих.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOperations"]'
    },
    content: {
      title: 'Операции',
      description:
        'Операции технологического процесса по ПЗ текущей строки в порядке выполнения. В ячейках показаны сроки, время выполнения и готовность по каждой операции. Нажмите на операцию, чтобы открыть её подробности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-OperationCell"]'
    },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «часы / минуты», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thExecutionTime"]'
    },
    content: {
      title: 'Время выполнения, ч/мин',
      description:
        'Расчётное время по технологическим операциям: на одну штуку, на весь объём текущего ПЗ и на оставшееся количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thItemTime"]'
    },
    content: {
      title: 'Время выполнения — 1 шт',
      description:
        'Суммарное время технологических операций для одной штуки, в часах и минутах.<br><br>Для каждой операции: Подготовительное время + Основное время + Вспомогательное время.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thAllTime"]'
    },
    content: {
      title: 'Время выполнения — Все по ПЗ',
      description:
        'Суммарное время технологических операций для количества по текущему ПЗ, в часах и минутах.<br><br>Для каждой операции: Подготовительное время + (Основное время + Вспомогательное время) × Количество по ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thLeftTime"]'
    },
    content: {
      title: 'Время выполнения — Осталось на ПЗ',
      description:
        'Время, необходимое для завершения операций текущего ПЗ, в часах и минутах. Выполненное количество по отметкам вычитается.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-SearchInput"]' },
    content: {
      title: 'Поиск',
      description:
        'Поиск по обозначению и наименованию детали, сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-PrintButton"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoardProduction-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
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
    [tablesEnumConfig.operationList]: [
      '[data-tour-id="OperationTableProduction-thOperations"]',
      '[data-tour-id="OperationTableProduction-OperationCell"]'
    ],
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
