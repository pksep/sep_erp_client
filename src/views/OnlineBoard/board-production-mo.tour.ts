import { TourStep } from '@/stores/onboarding';

/**
 * @title Онлайн табло
 * @type Страница
 */
export const boardProductionMOTour: TourStep[] = [
  {
    attachTo: { element: '[data-testid="OnlineBoard-main"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Страница отображает текущее состояние производственных заданий для металлообработки по ПЗ сборки.'
    }
  },
  {
    attachTo: { element: '#board-filter-calendar' },
    content: {
      title: 'Фильтр по дате',
      description: 'Выберите диапазон дат для фильтрации по дате начала работ.'
    }
  },
  {
    attachTo: { element: '#board-filter-employees' },
    content: {
      title: 'Фильтр по сотрудникам',
      description:
        'Фильтрация данных по конкретному сотруднику. Можно выбрать одного или нескольких.'
    }
  },
  {
    attachTo: { element: '#board-filter-operations' },
    content: {
      title: 'Тип операции',
      description:
        'Фильтрация по типу технологической операции (токарная, фрезерная и т.д.).'
    }
  },
  {
    attachTo: { element: '.board-filters__order-filter' },
    content: {
      title: 'Фильтр по заказам',
      description: 'Фильтрация по заказам покупателей или внутренним заказам.'
    }
  },
  {
    attachTo: { element: '.board-filters__parent-filter' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрация по родительским изделиям, сборочным единицам и деталям.'
    }
  },
  {
    attachTo: { element: '.production-filter' },
    content: {
      title: 'Фильтр по ПЗ',
      description: 'Фильтрация по конкретным производственным заданиям.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-SearchInput"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-Popover"]' },
    content: {
      title: 'Действия',
      description:
        'Меню действий с позицией: Заказы, Производственные задания, Принадлежность, ПЗ по родителям.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thNumber"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-testid="OperationTable-thProductionTaskNumber"]'
    },
    content: {
      title: 'Номер ПЗ сборки',
      description:
        'Номер производственного задания на сборку, к которому относится деталь.'
    }
  },
  {
    attachTo: {
      element: '[data-testid="OperationTable-thProductionTaskFinishDate"]'
    },
    content: {
      title: 'Дата выполнения ПЗ',
      description: 'Плановая дата завершения производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thResponsible"]' },
    content: {
      title: 'Сотрудник сборки',
      description: 'Ответственный сотрудник, назначенный на выполнение задания.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thStartDate"]' },
    content: {
      title: 'Начало работ',
      description: 'Дата и время начала работ по данной позиции.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thImage"]' },
    content: {
      title: 'Изображение',
      description: 'Фотография или чертёж детали.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thDesignation"]' },
    content: {
      title: 'Обозначение',
      description: 'Конструкторское обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thName"]' },
    content: {
      title: 'Наименование',
      description:
        'Название детали. Клик по наименованию открывает карточку детали.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thUrgencyDate"]' },
    content: {
      title: 'Требуемое время готовности',
      description: 'Крайний срок, к которому деталь должна быть готова.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thPlanDate"]' },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Прогнозная дата окончания изготовления. Зелёный — в срок, красный — просрочка.'
    }
  },
  {
    attachTo: {
      element: '[data-testid="OperationTable-thEditProductionTaskMO"]'
    },
    content: {
      title: 'Изменить ПЗ по МО',
      description:
        'Возможность изменения производственного задания по металлообработке.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thNeedDeficitCount"]' },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Количество недостающих деталей для выполнения производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-testid="OperationTable-thOrderedProductionTaskMO"]'
    },
    content: {
      title: 'Заказано по ПЗ МО',
      description:
        'Количество деталей, заказанных по производственному заданию на металлообработку.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thOrdered"]' },
    content: {
      title: 'Заказано',
      description: 'Общее количество заказанных деталей.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thOperations-count"]' },
    content: {
      title: 'Количество операций',
      description:
        'Количество технологических операций в маршруте. Клик открывает маршрутную карту.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thOperations"]' },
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
        '[data-testid="OperationTable-thOperations-allProductionTaskCount"]'
    },
    content: {
      title: 'Все по заказу склада',
      description: 'Общее количество изделий, требуемое по заказу склада.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thItemTime"]' },
    content: {
      title: 'Время выполнения - 1 шт',
      description: 'Время выполнения одной единицы продукции.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thAllTime"]' },
    content: {
      title: 'Время выполнения - Все',
      description: 'Общее время выполнения всего заказа.'
    }
  },
  {
    attachTo: { element: '[data-testid="OperationTable-thLeftTime"]' },
    content: {
      title: 'Время выполнения - Оставшиеся',
      description: 'Оставшееся время до завершения работ.'
    }
  },
  {
    attachTo: { element: '[data-testid="OnlineBoard-PrintButton"]' },
    content: {
      title: 'Печать',
      description: 'Печать текущего состояния табло.'
    }
  }
];
