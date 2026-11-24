import { StockOrderType, tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';
import type { ColumnTourSelectors } from '@/extensions/tour/interface/interface';

export const onlineBoardSearchTourSelector =
  '[data-tour-id="OperationTable-SearchInput"]';

export const onlineBoardHeaderServiceTourSelectors = {
  entityPopover: '[data-tour-id="OperationTable-Popover"]'
};

/**
 * @title Онлайн табло
 * @type Страница
 */
export const onlineBoardTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-Main"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Сводная таблица изготовления деталей, сборочных единиц и изделий. Здесь можно отслеживать сроки готовности, заказанное количество, выполнение операций и оставшееся время работ.'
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
    attachTo: { element: '[data-tour-id="OnlineBoard-Switch"]' },
    content: {
      title: 'Тип производства',
      description:
        'Переключает таблицу между металлообработкой деталей и сборкой сборочных единиц и изделий.'
    }
  },
  {
    attachTo: { element: onlineBoardSearchTourSelector },
    content: {
      title: 'Поиск',
      description:
        'Поиск по обозначению и наименованию детали, сборочной единицы или изделия.'
    }
  },
  {
    attachTo: {
      element: onlineBoardHeaderServiceTourSelectors.entityPopover
    },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступны: «Список заказов».'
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
      description: 'Изображение детали, сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thDesignation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали, сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thName"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали, сборочной единицы или изделия. Нажмите на название, чтобы открыть карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thType"]' },
    content: {
      title: 'Тип',
      description: 'Тип позиции: СБ — сборочная единица, ИЗД — изделие.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thStartTime"]' },
    content: {
      title: 'Начало работ',
      description:
        'Дата и время начала первой операции изготовления детали, сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thNeedTime"]' },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым должна быть завершена последняя операция изготовления детали, сборочной единицы или изделия. Нажмите на дату, чтобы открыть «Список заказов».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thEstimateDate"]' },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Расчётная дата и время завершения последней операции изготовления детали, сборочной единицы или изделия с учётом рабочего календаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thWorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer">Разница</a> между началом первой операции и готовностью комплектующих или материалов, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thCalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Разница</a> между расчётным началом работ и началом первой операции, в рабочих часах.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемым временем готовности и расчётной датой изготовления, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Требуемое время готовности − Расчётная дата изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thWarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Дата, к которой деталь, сборочная единица или изделие должны быть готовы для передачи на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Суммарное количество детали, сборочной единицы или изделия, заказанное по производственным заданиям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOrdered"]' },
    content: {
      title: 'Заказано на производстве',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">Количество</a> деталей, сборочных единиц или изделий, заказанное складом у производства и ещё не оприходованное.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thRendessToComplectation"]'
    },
    content: {
      title: 'Готово к комплектации',
      description:
        'Количество сборочных единиц или изделий, для которых уже можно скомплектовать наборы из доступных комплектующих.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations"]' },
    content: {
      title: 'Операции',
      description:
        'Операции технологического процесса в порядке выполнения. В ячейках показаны сроки, время выполнения и готовность по каждой операции. Нажмите на операцию, чтобы открыть её подробности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-OperationCell"]' },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «часы / минуты», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thExecutionTime"]'
    },
    content: {
      title: 'Время выполнения, ч/мин',
      description:
        'Расчётное время по технологическим операциям: на одну штуку, на весь заказанный объём и на оставшееся количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thItemTime"]' },
    content: {
      title: 'Время выполнения — 1 шт',
      description:
        'Суммарное время технологических операций для одной штуки, в часах и минутах.<br><br>Для каждой операции: Подготовительное время + Основное время + Вспомогательное время.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thAllTime"]' },
    content: {
      title: 'Время выполнения — Все',
      description:
        'Суммарное время технологических операций для всего заказанного количества, в часах и минутах.<br><br>Для каждой операции: Подготовительное время + (Основное время + Вспомогательное время) × Количество по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thLeftTime"]' },
    content: {
      title: 'Время выполнения — Оставшиеся',
      description:
        'Суммарное время незавершённых технологических операций, в часах и минутах. Выполненное количество по отметкам вычитается.<br><br>Для каждой незавершённой операции: Подготовительное время + (Основное время + Вспомогательное время) × Оставшееся количество.'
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
    attachTo: { element: '[data-tour-id="OnlineBoard-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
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
    [tablesEnumConfig.operationList]: [
      '[data-tour-id="OperationTable-thOperations"]',
      '[data-tour-id="OperationTable-OperationCell"]'
    ],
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
