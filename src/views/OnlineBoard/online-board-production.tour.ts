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
        'Онлайн-табло по ПЗ показывает позиции именно в разрезе производственных заданий: что заказано, сколько осталось и какая трудоемкость получается по текущей выборке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Фильтр по дате',
      description: 'Ограничивает табло выбранным периодом. После выбора дат в таблице остаются позиции и задания, которые относятся к этому диапазону.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Фильтр по сотрудникам',
      description:
        'Оставляет работы выбранных сотрудников. Можно выбрать одного или нескольких исполнителей, чтобы посмотреть их вклад в текущие ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description:
        'Оставляет позиции с выбранными типами операций. Так удобнее смотреть, например, только токарные, фрезерные или другие нужные работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Readiness"]' },
    content: {
      title: 'Готовность к комплектации',
      description:
        'В режиме сборки показывает позиции, которые уже можно передавать на комплектацию. Полезно, когда нужно быстро найти готовый к следующему этапу объем.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказам',
      description: 'Фильтрует табло по заказам покупателей или внутренним заказам. Это помогает смотреть производство не целиком, а под конкретную потребность.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Ограничивает список родительскими изделиями, сборками или деталями. Так проще понять, какие позиции нужны для выбранного изделия или узла.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionFilter"]' },
    content: {
      title: 'Фильтр по ПЗ',
      description: 'Оставляет данные только по выбранным производственным заданиям. Удобно, когда нужно проверить объемы и остатки по конкретным ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Settings"]' },
    content: {
      title: 'Конфигурация таблицы',
      description: 'Открывает настройку видимости колонок. Можно оставить только те показатели, которые нужны для текущей работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-SwitchType"]' },
    content: {
      title: 'Тип производства',
      description:
        'Переключает табло между металлообработкой и сборкой. Вместе с режимом меняются доступные колонки и фильтры.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-SearchInput"]' },
    content: {
      title: 'Поиск',
      description: 'Ищет позицию по обозначению или наименованию. Результат обновляет текущую таблицу с учетом выбранных фильтров.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-Popover"]' },
    content: {
      title: 'Действия',
      description: 'Открывает дополнительные действия по позиции: связанные заказы, ПЗ и другие переходы, которые помогают понять происхождение потребности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thNumber"]' },
    content: {
      title: '№',
      description: 'Номер строки в текущем списке. Он нужен только для удобства просмотра и меняется при фильтрации или сортировке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-th-number-order"]'
    },
    content: {
      title: 'Номер ПЗ',
      description: 'Номер производственного задания. По нему проще всего сверять задание между разделами и быстро находить нужное ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-th-date"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Для ПЗ это плановый срок, к которому задание должно быть выполнено. В отметках это уже фактическая дата, когда часть работы закрыли.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-Prodoction-Popover"]'
    },
    content: {
      title: 'Действия (ПЗ)',
      description:
        'Открывает действия, связанные с производственным заданием в строке. Помогает быстро перейти к деталям ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thImage"]' },
    content: {
      title: 'Изображение',
      description: 'Миниатюра из карточки позиции. Помогает быстрее узнать деталь, сборку или изделие без открытия карточки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Код или обозначение позиции, по которому ее обычно ищут в работе. Особенно полезно, когда названия похожи, а выбрать нужно конкретную деталь, сборку или изделие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thName"]' },
    content: {
      title: 'Наименование',
      description:
        'Понятное название позиции, операции или оборудования. Обычно по нему проще всего сориентироваться в строке, а клик открывает карточку с подробностями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTableProduction-thType"]' },
    content: {
      title: 'Тип',
      description: 'Подсказывает, что перед вами: деталь, сборка, изделие или направление ПЗ. Так проще понять, к какому производственному процессу относится строка.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-startTime"]'
    },
    content: {
      title: 'Начало работ',
      description: 'Когда по расчету должна начаться операция. Дата зависит от очереди, стартового времени исполнителя или оборудования и длительности предыдущих операций.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description: 'Срок, к которому позиция должна быть готова, чтобы не задержать следующий этап. По нему видно, укладывается ли текущий план в нужную дату.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Когда позиция должна быть готова по текущему расчету. Если эта дата позже требуемой, строка помогает быстро заметить риск просрочки.'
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
        'Когда позиция должна быть готова для передачи на склад или дальше по процессу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thPlanDate"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата отгрузки по связанному заказу. По ней удобно понять, насколько производство успевает к обязательствам перед заказчиком.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Сколько этой позиции включено в производственные задания. Это объем, который нужно изготовить именно по ПЗ.'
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
        'Сколько этой детали заказано во всех ПЗ, которые сейчас попали в выборку. Так можно сразу увидеть общий объем по позиции, не открывая задания по одному.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOrderedTotal"]'
    },
    content: {
      title: 'Заказано (Всего)',
      description: 'Сколько уже передано в производство по этой позиции. Это число сравнивают с выполненным количеством и остатком.'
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
        'Сколько уже можно передавать на комплектацию. Колонка помогает понять, можно ли двигать позицию дальше, не ожидая весь объем.'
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
        'Операции, связанные со строкой. Обычно по клику можно открыть маршрут или посмотреть детали работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thOperations"]'
    },
    content: {
      title: 'Операции',
      description:
        'Операции, связанные со строкой. Обычно по клику можно открыть маршрут или посмотреть детали работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thItemTime"]'
    },
    content: {
      title: 'Время выполнения - 1 шт',
      description: 'Норматив на одну единицу. Удобно сравнивать с временем на весь заказ и на оставшийся объем.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thAllTime"]'
    },
    content: {
      title: 'Время выполнения - Все',
      description:
        'Сколько времени по нормам нужно на весь объем, заказанный по ПЗ. Расчет идет по операциям и количеству в задании.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTableProduction-thLeftTime"]'
    },
    content: {
      title: 'Время выполнения - Осталось',
      description: 'Сколько времени еще осталось по ПЗ. Уже закрытые отметками количества вычитаются, поэтому здесь видна только незавершенная часть.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-PrintButton"]' },
    content: {
      title: 'Печать',
      description: 'Готовит печатную версию текущего табло с выбранными фильтрами и видимыми колонками.'
    }
  }
];
