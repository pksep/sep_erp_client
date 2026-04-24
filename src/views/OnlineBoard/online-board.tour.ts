import { TourStep } from '@/stores/onboarding';
import { StockOrderType } from '@pksep/zod-shared';

export const onlineBoardTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-Main"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Сводное табло по сущностям. Здесь смотрят «Заказано по ПЗ», «Заказано», «Готово к комплектации», а в операциях время показывается для 1 шт., всего объема и оставшегося объема.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Фильтр по дате',
      description:
        'Фильтр списка по выбранному периоду.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Фильтр по сотрудникам',
      description:
        'Фильтр позиций по выбранным сотрудникам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description:
        'Фильтр позиций по типу операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Readiness"]' },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Статус, который показывает, достаточно ли на складе всех необходимых дочерних компонентов для комплектации родительской единицы.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказам',
      description:
        'Фильтр позиций по выбранным заказам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтр по родительским изделиям, сборкам или деталям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionFilter"]' },
    content: {
      title: 'Фильтр по производственным заданиям',
      description:
        'Фильтр данных по выбранным производственным заданиям.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="BoardFilters-Settings"]' },
    content: {
      title: 'Конфигурация таблицы',
      description:
        'Настройка видимости колонок таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-Switch"]' },
    content: {
      title: 'Тип производства',
      description:
        'Переключение режима между металлообработкой и сборкой.'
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
    attachTo: { element: '[data-tour-id="OperationTable-Popover"]' },
    content: {
      title: 'Действия',
      description:
        'Доступные действия по выбранной позиции.'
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
      description:
        'Тип производственной сущности.'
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
      title: 'Требуемое время',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию самой последней операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thEstimateDate"]' },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля даты плановой готовности на операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thWarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thUrgencyDate"]' },
    content: {
      title: 'Срочность',
      description:
        'Контрольная дата срочности по заказу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thPlanDate"]' },
    content: {
      title: 'Плановая отгрузка',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Заказанное по текущему ПЗ количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOrdered"]' },
    content: {
      title: 'Заказано',
      description: 'Заказано на производстве.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thRendessToComplectation"]'
    },
    content: {
      title: 'Готово к комплектации',
      description:
        'Количество по текущей сущности, готовое к комплектации.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations-count"]' },
    content: {
      title: 'Операции',
      description: 'Количество операций в ТП.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations"]' },
    content: {
      title: 'Список операций',
      description: 'Операции, связанные с сущностью.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thItemTime"]' },
    content: {
      title: 'Время на 1 шт',
      description:
        'Время производства одной операции в формате ч/мин.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thAllTime"]' },
    content: {
      title: 'Общее время',
      description:
        'Время производства одной операции в формате ч/мин, умноженное на сделанное количество отметок по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thLeftTime"]' },
    content: {
      title: 'Осталось',
      description:
        'Время производства одной операции в формате ч/мин, умноженное на оставшееся количество отметок по операции.'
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
