import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для страницы Производственные задания
 * @type Страница
 */
export const productionTaskTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Main"]' },
    content: {
      title: 'Производственные задания',
      description:
        'Основной список ПЗ для планирования и контроля. Отсюда открывают состав задания, связанные операции, исполнителей, действующие и архивные ПЗ.'
    }
  },

  // --- Header Filters ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-TypeSwitch"]' },
    content: {
      title: 'Тип производства',
      description:
        'Переключает список между всеми ПЗ, сборкой и металлообработкой. Вместе со списком обновляются операции и исполнители справа.'
    }
  },

  // --- Table Section Start ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-TableTitle"]' },
    content: {
      title: 'Таблица заданий',
      description:
        'Здесь собраны ПЗ, отсортированные по сроку выполнения. Один клик выбирает ПЗ и обновляет правые панели, двойной открывает карточку задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-StatusFilter"]' },
    content: {
      title: 'Статус задания',
      description:
        'Позволяет смотреть текущие или архивные ПЗ отдельно. Так завершенные и снятые с работы задания не смешиваются с живым планом.'
    }
  },

  // --- Table & Search ---
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'Ищет ПЗ по номеру, а также по названию или обозначению позиций внутри задания. История помогает быстро повторить прошлый запрос.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thPZNumber"]' },
    content: {
      title: 'Номер ПЗ',
      description: 'Номер производственного задания. По нему проще всего сверять задание между разделами и быстро находить нужное ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDateCreate"]' },
    content: {
      title: 'Дата создания',
      description: 'Когда ПЗ завели в системе. По этой дате видно, насколько давно задание находится в работе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thType"]' },
    content: {
      title: 'Тип ПЗ',
      description: 'Направление задания: МО для деталей и металлообработки, СБ для сборок и изделий. От этого зависит состав работ и данные в правых панелях.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDueDate"]' },
    content: {
      title: 'Дата выполнения',
      description:
        'Для ПЗ это плановый срок, к которому задание должно быть выполнено. В отметках это уже фактическая дата, когда часть работы закрыли.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDescription"]' },
    content: {
      title: 'Описание',
      description: 'Рабочий комментарий к ПЗ. Здесь обычно оставляют пояснения по партии, ограничения или другую информацию, важную для планирования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thStatus"]' },
    content: {
      title: 'Управление статусом',
      description:
        'Состояние ПЗ. Через эту колонку задание можно отправить в архив, чтобы убрать его из текущего плана.'
    }
  },

  // --- Create Button Moved Here ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-CreateButton"]' },
    content: {
      title: 'Создание ПЗ',
      description:
        'Открывает выбор типа нового задания. После выбора можно создать ПЗ на сборку или металлообработку.'
    }
  },

  // --- Right Side Panels ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Accordion-Metal"]' },
    content: {
      title: 'Операции МО',
      description:
        'Список операций МО по выбранному ПЗ или текущей выборке. По операции можно перейти к связанным задачам и увидеть детали с оборудованием.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Accordion-Assembly"]' },
    content: {
      title: 'Операции Сборки',
      description: 'Сборочные операции по выбранному ПЗ или текущей выборке. По ним быстро видно, какие работы нужны и где сосредоточена нагрузка.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Accordion-Executors"]'
    },
    content: {
      title: 'Исполнители',
      description:
        'Кто назначен на операции выбранного ПЗ или текущей выборки. В строке видно количество позиций и расчетное время по работам сотрудника.'
    },
    options: { placement: 'left' }
  },

  // --- Executors Table Columns ---
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Executors-thPopover"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'Открывает переход к работам выбранного исполнителя. Если выбрано конкретное ПЗ, переход покажет его работы только в рамках этого задания.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Номер сотрудника в системе. Он помогает без ошибки выбрать исполнителя, даже если в списке есть похожие ФИО.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thName"]' },
    content: {
      title: 'ФИО',
      description: 'Исполнитель, который назначен на работы или попал в сводку по выбранным заданиям.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thCount"]' },
    content: {
      title: 'Кол-во позиций',
      description:
        'Сколько строк работ попало в текущую выборку. Если сотрудник или оборудование участвует в нескольких позициях, каждая считается отдельно.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTime"]' },
    content: {
      title: 'Необходимое время',
      description:
        'Сколько времени по нормам нужно исполнителю на его работы в ПЗ. Время считается по назначенным операциям и объему работ.'
    },
    options: { placement: 'left' }
  }
];
