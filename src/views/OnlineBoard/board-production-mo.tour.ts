import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';
import type { ColumnTourSelectors } from '@/extensions/tour/interface/interface';

/**
 * @title Онлайн табло
 * @type Страница
 */
export const boardProductionMOTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OnlineBoardProductionMO-Main"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Раздел отображает детали по родительским ПЗ сборки из сводной таблицы детали. Для разных ПЗ детали выводятся отдельные строки со своими датами, количествами и операциями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Период',
      description: 'Выбор диапазона дат для фильтрации по дате начала работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Сотрудники',
      description: 'Фильтрация по одному или нескольким сотрудникам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Операции',
      description: 'Фильтрация по типу технологических операций.'
    }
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
      title: 'ПЗ',
      description: 'Фильтрация по производственным заданиям.'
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
      title: 'Действия',
      description:
        'Дополнительные операции: заказы, ПЗ, принадлежность, связи по родителям.'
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
      title: 'ПЗ сборки',
      description:
        'Родительское производственное задание сборки из сводной таблицы детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thProductionTaskFinishDate"]'
    },
    content: {
      title: 'Дата выполнения',
      description: 'Плановая дата завершения производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thResponsible"]'
    },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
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
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thUrgencyDate"]'
    },
    content: {
      title: 'Требуемая готовность',
      description:
        'Требуемая дата по самому последнему производственному заданию и последней операции этой сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thPlanDate"]'
    },
    content: {
      title: 'Расчётная дата',
      description:
        'Расчётная дата из самого крайнего ПЗ этой сущности по последней операции и полю плановой готовности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thStartDate"]'
    },
    content: {
      title: 'Начало работ сборки',
      description: 'Дата начала работ по производственному заданию сборки.'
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
        'Начало работ первой операции минус самая поздняя расчётная дата изготовления ребёнка, дефицитного именно для этой комплектации. Без исходных дат отображается прочерк.'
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
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thEditProductionTaskMO"]'
    },
    content: {
      title: 'Редактировать ПЗ МО',
      description: 'Изменение производственного задания по металлообработке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thNeedDeficitCount"]'
    },
    content: {
      title: 'Дефицит',
      description:
        'Готовое значение дефицита родительского ПЗ из сводной таблицы детали. Складской остаток и обеспечение повторно не вычитаются.'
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
        'Количество, заказанное в ПЗ металлообработки текущей строки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thOrdered"]'
    },
    content: {
      title: 'Заказано на производстве',
      description:
        'Незакрытое количество по заказам склада детали. Выполнение операций ПЗ само по себе не уменьшает этот объём.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thOperations"]'
    },
    content: {
      title: 'Операции',
      description:
        'Информация о предыдущей, текущей и следующей операции технологического процесса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thExecutionTime"]'
    },
    content: {
      title: 'Время выполнения',
      description:
        'Группа столбцов с временем выполнения на единицу, общим временем и оставшимся временем.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thOperations-allProductionTaskCount"]'
    },
    content: {
      title: 'Всего по заказу',
      description: 'Общее количество изделий по заказу склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thItemTime"]'
    },
    content: {
      title: 'Время на 1 шт',
      description: 'Нормативное время изготовления одной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thAllTime"]'
    },
    content: {
      title: 'Общее время',
      description: 'Суммарное время выполнения задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thLeftTime"]'
    },
    content: {
      title: 'Оставшееся время',
      description: 'Время, необходимое для завершения работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OnlineBoardProductionMO-PrintButton"]'
    },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OnlineBoardProductionMO-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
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
    [tablesEnumConfig.operationList]:
      '[data-tour-id="OperationTableProductionMO-thOperations"]',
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
