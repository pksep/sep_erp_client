import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';
import type { ColumnTourSelectors } from '@/extensions/tour/interface/interface';

/**
 * @title Онлайн табло для МО по ПЗ Сборки
 * @type Страница
 */
export const boardProductionMOTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OnlineBoardProductionMO-Main"]' },
    content: {
      title: 'Онлайн табло для МО по ПЗ Сборки',
      description:
        'Таблица деталей, необходимых для производственных заданий сборки. Здесь можно отслеживать дефицит деталей, связанные ПЗ металлообработки, сроки изготовления и выполнение операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Начало работ сборки',
      description: 'Фильтрует по дате начала работ сборки за выбранный период.'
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
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description: 'Фильтрует по выбранным типам технологических операций.'
    }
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
        'Фильтрует по выбранным родительским сущностям: показывает необходимые для них комплектующие. <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">Подробнее о фильтре</a>.'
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
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-SearchInput"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-Popover"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Список заказов», «Производственные задания», «Принадлежность» и «ПЗ по родителям».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thNumber"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thProductionTaskNumber"]'
    },
    content: {
      title: 'Номер ПЗ сборки',
      description: 'Номер производственного задания сборки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thProductionTaskFinishDate"]'
    },
    content: {
      title: 'Дата выполнения ПЗ',
      description: 'Плановая дата выполнения производственного задания сборки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thImage"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProductionMO-thName"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thUrgencyDate"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым деталь нужна для начала работ по ПЗ сборки. Нажмите на дату, чтобы открыть «Список заказов».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thPlanDate"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Расчётная дата и время завершения последней операции изготовления детали по связанному ПЗ металлообработки с учётом рабочего календаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемой и расчётной датами завершения последней операции детали по ПЗ металлообработки, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thStartDate"]'
    },
    content: {
      title: 'Начало работ сборки',
      description:
        'Дата и время начала работ по производственному заданию сборки, для которого нужна деталь.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thWorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer">Разница</a> между началом первой операции детали по ПЗ металлообработки и готовностью материалов, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thCalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Разница</a> между расчётным началом работ и началом первой операции детали по ПЗ металлообработки, в рабочих часах.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thNeedDeficitCount"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description: 'Недостающее количество детали для ПЗ сборки текущей строки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thOrderedProductionTaskMO"]'
    },
    content: {
      title: 'Заказано по ПЗ МО',
      description:
        'Количество детали, заказанное по связанному ПЗ металлообработки текущей строки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thOrdered"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">Количество</a> деталей, заказанное складом у производства и ещё не оприходованное.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thOperations"]'
    },
    content: {
      title: 'Операции',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#%D0%BB%D0%B5%D0%B3%D0%B5%D0%BD%D0%B4%D0%B0-%D1%8F%D1%87%D0%B5%D0%B8%D0%BA%D0%B8-%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D0%B8" target="_blank" class="link">Информация</a> об операциях технологического процесса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-OperationCell"]'
    },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «часы / минуты», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thExecutionTime"]'
    },
    content: {
      title: 'Время выполнения, ч/мин',
      description:
        'Расчётное время по операциям металлообработки: на одну деталь, на весь объём связанного ПЗ и на оставшееся количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thItemTime"]'
    },
    content: {
      title: 'Время выполнения — 1 шт',
      description:
        'Суммарное время технологических операций для одной детали, в часах и минутах.<br><br>Для каждой операции: Подготовительное время + Основное время + Вспомогательное время.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thAllTime"]'
    },
    content: {
      title: 'Время выполнения — Все по ПЗ',
      description:
        'Суммарное время технологических операций для количества по связанному ПЗ металлообработки, в часах и минутах.<br><br>Для каждой операции: Подготовительное время + (Основное время + Вспомогательное время) × Количество по ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thLeftTime"]'
    },
    content: {
      title: 'Время выполнения — Осталось на ПЗ',
      description:
        'Время, необходимое для изготовления недостающего для ПЗ сборки количества деталей, в часах и минутах. Расчёт учитывает незавершённые операции связанного ПЗ металлообработки и выполненное по отметкам количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OnlineBoardProductionMO-PrintButton"]'
    },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OnlineBoardProductionMO-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];

export const boardProductionMOColumnTourSelectors: ColumnTourSelectors<tablesEnumConfig> =
  {
    [tablesEnumConfig.number]:
      '[data-tour-id="OperationTableProductionMO-thNumber"]',
    [tablesEnumConfig.relativeProductionTaskId]:
      '[data-tour-id="OperationTableProductionMO-thProductionTaskNumber"]',
    [tablesEnumConfig.productionTaskDueDate]:
      '[data-tour-id="OperationTableProductionMO-thProductionTaskFinishDate"]',
    [tablesEnumConfig.image]:
      '[data-tour-id="OperationTableProductionMO-thImage"]',
    [tablesEnumConfig.designation]:
      '[data-tour-id="OperationTableProductionMO-thDesignation"]',
    [tablesEnumConfig.name]:
      '[data-tour-id="OperationTableProductionMO-thName"]',
    [tablesEnumConfig.calculatedCreateTime]:
      '[data-tour-id="OperationTableProductionMO-thUrgencyDate"]',
    [tablesEnumConfig.calculateNeedsTime]:
      '[data-tour-id="OperationTableProductionMO-thPlanDate"]',
    [tablesEnumConfig.startTime]:
      '[data-tour-id="OperationTableProductionMO-thStartDate"]',
    [tablesEnumConfig.workStartReadinessDelay]:
      '[data-tour-id="OperationTableProductionMO-thWorkStartReadinessDelay"]',
    [tablesEnumConfig.calculatedStartTimeDelay]:
      '[data-tour-id="OperationTableProductionMO-thCalculatedStartTimeDelay"]',
    [tablesEnumConfig.productionDelay]:
      '[data-tour-id="OperationTableProductionMO-thProductionDelay"]',
    [tablesEnumConfig.deficitByProductionTask]:
      '[data-tour-id="OperationTableProductionMO-thNeedDeficitCount"]',
    [tablesEnumConfig.orderedByProduction]:
      '[data-tour-id="OperationTableProductionMO-thOrderedProductionTaskMO"]',
    [tablesEnumConfig.ordered]:
      '[data-tour-id="OperationTableProductionMO-thOrdered"]',
    [tablesEnumConfig.operationList]: [
      '[data-tour-id="OperationTableProductionMO-thOperations"]',
      '[data-tour-id="OperationTableProductionMO-OperationCell"]'
    ],
    [tablesEnumConfig.totalTimePerItem]: [
      '[data-tour-id="OperationTableProductionMO-thExecutionTime"]',
      '[data-tour-id="OperationTableProductionMO-thItemTime"]'
    ],
    [tablesEnumConfig.totalTime]:
      '[data-tour-id="OperationTableProductionMO-thAllTime"]',
    [tablesEnumConfig.totalRemainingTime]:
      '[data-tour-id="OperationTableProductionMO-thLeftTime"]'
  };

export const boardProductionMOFooterTourSelectors = [
  '[data-tour-id="OnlineBoardProductionMO-PrintButton"]',
  '[data-tour-id="OnlineBoardProductionMO-ExcelExport"]'
];
