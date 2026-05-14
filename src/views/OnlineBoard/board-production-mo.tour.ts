import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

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
        'Страница отображает текущее состояние производственных заданий для металлообработки по ПЗ сборки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Фильтр по дате',
      description: 'Выберите диапазон дат для фильтрации по дате начала работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Фильтр по сотрудникам',
      description:
        'Фильтрация данных по конкретному сотруднику. Можно выбрать одного или нескольких.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description:
        'Фильтрация по типу технологической операции (токарная, фрезерная и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказам',
      description: 'Фильтрация по заказам покупателей или внутренним заказам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрация по родительским изделиям, сборочным единицам и деталям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionFilter"]' },
    content: {
      title: 'Фильтр по ПЗ',
      description: 'Фильтрация по конкретным производственным заданиям.'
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
        'Меню действий с позицией: Заказы, Производственные задания, Принадлежность, ПЗ по родителям.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thNumber"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thProductionTaskNumber"]'
    },
    content: {
      title: 'Номер ПЗ сборки',
      description:
        'Номер производственного задания на сборку, к которому относится деталь.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thProductionTaskFinishDate"]'
    },
    content: {
      title: 'Дата выполнения ПЗ',
      description: 'Плановая дата завершения производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thResponsible"]'
    },
    content: {
      title: 'Сотрудник сборки',
      description: 'Ответственный сотрудник, назначенный на выполнение задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thImage"]'
    },
    content: {
      title: 'Изображение',
      description: 'Фотография или чертёж детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Конструкторское обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProductionMO-thName"]' },
    content: {
      title: 'Наименование',
      description:
        'Название детали. Клик по наименованию открывает карточку детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thStartDate"]'
    },
    content: {
      title: 'Начало работ',
      description: 'Дата и время начала работ по данной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thUrgencyDate"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description: 'Крайний срок, к которому деталь должна быть готова.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thPlanDate"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Прогнозная дата окончания изготовления. Зелёный — в срок, красный — просрочка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thEditProductionTaskMO"]'
    },
    content: {
      title: 'Изменить ПЗ по МО',
      description:
        'Возможность изменения производственного задания по металлообработке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thNeedDeficitCount"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Количество недостающих деталей для выполнения производственного задания.'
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
        'Количество деталей, заказанных по производственному заданию на металлообработку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thOrdered"]'
    },
    content: {
      title: 'Заказано на производстве',
      description: 'Общее количество заказанных деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thOperations-count"]'
    },
    content: {
      title: 'Количество операций',
      description:
        'Количество технологических операций в маршруте. Клик открывает маршрутную карту.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thOperations"]'
    },
    content: {
      title: 'Операции',
      description: `Столбец содержит информацию о текущих операциях:

*   **Название операции** (например, Листовая резка)
*   **Количество (Сделано / Требуется)** (например, 3/21)
*   **Время (Время на 1 шт)** (например, 0.01 / 1)
*   **Дата завершения** (например, 16.02.2026 08:09)`
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTableProductionMO-thOperations-allProductionTaskCount"]'
    },
    content: {
      title: 'Все по заказу склада',
      description: 'Общее количество изделий, требуемое по заказу склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thItemTime"]'
    },
    content: {
      title: 'Время выполнения - 1 шт',
      description: 'Время выполнения одной единицы продукции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thAllTime"]'
    },
    content: {
      title: 'Время выполнения - Все',
      description: 'Общее время выполнения всего заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProductionMO-thLeftTime"]'
    },
    content: {
      title: 'Время выполнения - Оставшиеся',
      description: 'Оставшееся время до завершения работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OnlineBoardProductionMO-PrintButton"]'
    },
    content: {
      title: 'Печать',
      description: 'Печать текущего состояния табло.'
    }
  }
];

export const boardProductionMOColumnTourSelectors: Partial<
  Record<tablesEnumConfig, string>
> = {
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
  [tablesEnumConfig.name]: '[data-tour-id="OperationTableProductionMO-thName"]',
  [tablesEnumConfig.startTime]:
    '[data-tour-id="OperationTableProductionMO-thStartDate"]',
  [tablesEnumConfig.calculatedCreateTime]:
    '[data-tour-id="OperationTableProductionMO-thUrgencyDate"]',
  [tablesEnumConfig.calculateNeedsTime]:
    '[data-tour-id="OperationTableProductionMO-thPlanDate"]',
  [tablesEnumConfig.deficitByProductionTask]:
    '[data-tour-id="OperationTableProductionMO-thNeedDeficitCount"]',
  [tablesEnumConfig.orderedByProduction]:
    '[data-tour-id="OperationTableProductionMO-thOrderedProductionTaskMO"]',
  [tablesEnumConfig.ordered]:
    '[data-tour-id="OperationTableProductionMO-thOrdered"]',
  [tablesEnumConfig.operationsLength]:
    '[data-tour-id="OperationTableProductionMO-thOperations-count"]',
  [tablesEnumConfig.operationList]:
    '[data-tour-id="OperationTableProductionMO-thOperations"]',
  [tablesEnumConfig.totalTimePerItem]:
    '[data-tour-id="OperationTableProductionMO-thItemTime"]',
  [tablesEnumConfig.totalTime]:
    '[data-tour-id="OperationTableProductionMO-thAllTime"]',
  [tablesEnumConfig.totalRemainingTime]:
    '[data-tour-id="OperationTableProductionMO-thLeftTime"]'
};

export const boardProductionMOFooterTourSelectors = [
  '[data-tour-id="OnlineBoardProductionMO-PrintButton"]'
];
