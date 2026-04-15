import { TourStep } from '@/stores/onboarding';
import { StockOrderType } from '@pksep/zod-shared';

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
      description: 'Выбор диапазона дат для отображения списка заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Фильтр по сотрудникам',
      description: 'Отбор заданий, назначенных конкретным сотрудникам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description: 'Фильтрация по типу технологической операции.'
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
      description: 'Поиск и выбор конкретных заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description: 'Поиск и выбор конкретных родителей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionFilter"]' },
    content: {
      title: 'Фильтр по производственным заданиям',
      description: 'Поиск и выбор конкретных производственных заданий.'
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
    attachTo: { element: '[data-tour-id="OnlineBoard-Switch"]' },
    content: {
      title: 'Тип производства',
      description: 'Переключение между Металлообработкой и Сборкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-SearchInput"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-Popover"]' },
    content: {
      title: 'Действия',
      description: 'Меню действий для строки (открыть заказы, ПЗ и др.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thNumber"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thImage"]' },
    content: {
      title: 'Изображение',
      description: 'Изображение детали или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thDesignation"]' },
    content: {
      title: 'Обозначение',
      description: 'Конструкторское обозначение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thName"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thType"]' },
    content: {
      title: 'Тип',
      description: 'Тип изделия (СБ - сборочная единица, ИЗД - изделие).'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thStartTime"]' },
    content: {
      title: 'Начало работ',
      description: 'Дата и время фактического начала работ.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thNeedTime"]' },
    content: {
      title: 'Требуемое время',
      description: 'Время, к которому позиция должна быть готова.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thEstimateDate"]' },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Ожидаемая дата завершения производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thWarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Дата, к которой необходимо произвести сущность, по требованию склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thUrgencyDate"]' },
    content: {
      title: 'Срочность',
      description: 'Дата срочности заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thPlanDate"]' },
    content: {
      title: 'Плановая отгрузка',
      description: 'Дата планируемой отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Количество, заказанное по производственному заданию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOrdered"]' },
    content: {
      title: 'Заказано',
      description: 'Общее количество, которое необходимо произвести.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thRendessToComplectation"]'
    },
    content: {
      title: 'Готово к комплектации',
      description:
        'Количество изделий, полностью готовых к передаче на комплектацию.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations-count"]' },
    content: {
      title: 'Операции',
      description: 'Количество технологических операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations"]' },
    content: {
      title: 'Список операций',
      description: 'Детальный список операций с прогрессом выполнения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thItemTime"]' },
    content: {
      title: 'Время на 1 шт',
      description: 'Время изготовления одной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thAllTime"]' },
    content: {
      title: 'Общее время',
      description: 'Время изготовления всей партии.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thLeftTime"]' },
    content: {
      title: 'Осталось',
      description: 'Оставшееся время до завершения.'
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
