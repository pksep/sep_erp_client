import { TourStep } from '@/stores/onboarding';
import { StockOrderType } from '@pksep/zod-shared';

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
      description: 'Выберите диапазон дат для фильтрации данных.'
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
    attachTo: { element: '[data-tour-id="BoardFilters-Readiness"]' },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Показать только позиции, готовые к комплектации (все операции выполнены).'
    },
    options: { forType: StockOrderType.ass }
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
      description: 'Настройка отображения таблицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-SwitchType"]' },
    content: {
      title: 'Тип производства',
      description:
        'Переключение между режимами "Металлообработка" и "Сборка". В зависимости от выбора меняется состав колонок и фильтров.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-SearchInput"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-Popover"]' },
    content: {
      title: 'Действия',
      description: 'Меню дополнительных действий с позицией.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thNumber"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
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
      description: 'Плановая дата выполнения задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-Prodoction-Popover"]'
    },
    content: {
      title: 'Действия (ПЗ)',
      description:
        'Дополнительные действия, связанные с производственным заданием.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thImage"]' },
    content: {
      title: 'Изображение',
      description: 'Фотография или чертёж детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Конструкторское обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thName"]' },
    content: {
      title: 'Наименование',
      description:
        'Название детали. Клик по наименованию может открывать карточку детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thType"]' },
    content: {
      title: 'Тип',
      description: 'Тип изделия (СБ - сборочная единица, ИЗД - изделие).'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-startTime"]'
    },
    content: {
      title: 'Начало работ',
      description: 'Дата и время фактического начала работ.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description: 'Расчетное время, к которому изделие должно быть готово.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Прогнозируемая дата завершения изготовления.'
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
        'Дата, к которой необходимо произвести сущность, по требованию склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thPlanDate"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Запланированная дата отгрузки готовой продукции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Количество, заказанное в рамках текущего производственного задания.'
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
        'Общее количество, заказанное во всех производственных заданиях.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedTotal"]'
    },
    content: {
      title: 'Заказано (Всего)',
      description: 'Общее количество заказанных изделий.'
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
        'Количество изделий, полностью готовых к передаче на комплектацию.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOperations-count"]'
    },
    content: {
      title: 'Количество операций',
      description:
        'Общее количество технологических операций для данной детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOperations"]'
    },
    content: {
      title: 'Операции',
      description:
        'Детальная информация по каждой технологической операции (статус, выполнение).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thItemTime"]'
    },
    content: {
      title: 'Время выполнения - 1 шт',
      description: 'Нормативное время выполнения одной единицы продукции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thAllTime"]'
    },
    content: {
      title: 'Время выполнения - Все',
      description:
        'Общее нормативное время выполнения всего заказанного количества.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thLeftTime"]'
    },
    content: {
      title: 'Время выполнения - Осталось',
      description: 'Расчетное время, оставшееся до завершения всех работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-PrintButton"]' },
    content: {
      title: 'Печать',
      description: 'Распечатать текущее состояние таблицы.'
    }
  }
];
