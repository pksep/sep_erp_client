import { TourStep } from '@/stores/onboarding';
import { StockOrderType } from '@pksep/zod-shared';

export const onlineBoardTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OnlineBoard-Main"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Сводное табло по производству: потребность, выполненный объем, остатки и расчетная трудоемкость в одном месте.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Calendar"]' },
    content: {
      title: 'Фильтр по дате',
      description: 'Ограничивает табло выбранным периодом. После выбора дат в таблице остаются позиции, которые относятся к этому диапазону.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Employees"]' },
    content: {
      title: 'Фильтр по сотрудникам',
      description: 'Оставляет работы выбранных сотрудников. Можно выбрать одного или нескольких исполнителей, чтобы посмотреть их текущую нагрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Operations"]' },
    content: {
      title: 'Тип операции',
      description: 'Оставляет позиции с выбранными типами операций. Так удобнее смотреть только нужный вид работ.'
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
      description: 'Фильтрует табло по выбранным заказам. Это помогает смотреть производство не целиком, а под конкретную потребность.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardFilters-Parents"]' },
    content: {
      title: 'Фильтр по родителям',
      description: 'Ограничивает список родительскими изделиями, сборками или деталями. Так проще понять, какие позиции нужны для выбранного изделия или узла.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionFilter"]' },
    content: {
      title: 'Фильтр по производственным заданиям',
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
    attachTo: { element: '[data-tour-id="OnlineBoard-Switch"]' },
    content: {
      title: 'Тип производства',
      description: 'Переключает табло между металлообработкой и сборкой. Вместе с режимом меняются доступные колонки и фильтры.'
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
    attachTo: { element: '[data-tour-id="OperationTable-Popover"]' },
    content: {
      title: 'Действия',
      description: 'Открывает дополнительные действия по позиции: связанные заказы, ПЗ и другие переходы, которые помогают понять происхождение потребности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thNumber"]' },
    content: {
      title: '№',
      description: 'Номер строки в текущем списке. Он нужен только для удобства просмотра и меняется при фильтрации или сортировке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thImage"]' },
    content: {
      title: 'Изображение',
      description: 'Миниатюра из карточки позиции. Помогает быстрее узнать деталь, сборку или изделие без открытия карточки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thDesignation"]' },
    content: {
      title: 'Обозначение',
      description: 'Код или обозначение позиции, по которому ее обычно ищут в работе. Особенно полезно, когда названия похожи, а выбрать нужно конкретную деталь, сборку или изделие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thName"]' },
    content: {
      title: 'Наименование',
      description: 'Понятное название позиции, операции или оборудования. Обычно по нему проще всего сориентироваться в строке, а клик открывает карточку с подробностями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thType"]' },
    content: {
      title: 'Тип',
      description: 'Подсказывает, что перед вами: деталь, сборка, изделие или направление ПЗ. Так проще понять, к какому производственному процессу относится строка.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thStartTime"]' },
    content: {
      title: 'Начало работ',
      description: 'Когда по расчету должна начаться операция. Дата зависит от очереди, стартового времени исполнителя или оборудования и длительности предыдущих операций.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thNeedTime"]' },
    content: {
      title: 'Требуемое время',
      description: 'Срок, к которому позиция должна быть готова, чтобы не задержать следующий этап. По нему видно, укладывается ли текущий план в нужную дату.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thEstimateDate"]' },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Когда позиция должна быть готова по текущему расчету. Если эта дата позже требуемой, строка помогает быстро заметить риск просрочки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thWarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Когда позиция должна быть готова для передачи на склад или дальше по процессу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thUrgencyDate"]' },
    content: {
      title: 'Срочность',
      description: 'Контрольная дата срочности по заказу. Она помогает понять, какие позиции требуют внимания в первую очередь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thPlanDate"]' },
    content: {
      title: 'Плановая отгрузка',
      description: 'Дата отгрузки по связанному заказу. По ней удобно понять, насколько производство успевает к обязательствам перед заказчиком.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Сколько этой позиции включено в производственные задания. Это объем, который нужно изготовить именно по ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOrdered"]' },
    content: {
      title: 'Заказано',
      description: 'Сколько деталей уже передано в производство в текущей выборке. Это производственный объем, с которым сейчас работает участок.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTable-thRendessToComplectation"]'
    },
    content: {
      title: 'Готово к комплектации',
      description:
        'Сколько уже можно передавать на комплектацию. Колонка помогает понять, можно ли двигать позицию дальше, не ожидая весь объем.'
    },
    options: { forType: StockOrderType.ass }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations-count"]' },
    content: {
      title: 'Операции',
      description: 'Операции, связанные со строкой. Обычно по клику можно открыть маршрут или посмотреть детали работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thOperations"]' },
    content: {
      title: 'Список операций',
      description: 'Операции, связанные со строкой. Обычно по клику можно открыть маршрут или посмотреть детали работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thItemTime"]' },
    content: {
      title: 'Время на 1 шт',
      description: 'Норматив на одну единицу. Удобно сравнивать с временем на весь заказ и на оставшийся объем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thAllTime"]' },
    content: {
      title: 'Общее время',
      description: 'Сколько времени нужно на весь объем, который сейчас виден в табло. Расчет идет по операциям и количеству, переданному в производство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTable-thLeftTime"]' },
    content: {
      title: 'Осталось',
      description: 'Сколько времени еще осталось на незавершенный объем. Выполненные отметки уже вычтены.'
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
