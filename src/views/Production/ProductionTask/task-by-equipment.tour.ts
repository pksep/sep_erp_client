import { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания по оборудованию
 * @type Страница
 */
export const taskByEquipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания по оборудованию',
      description:
        'Страница отображает список производственных заданий, назначенных на выбранное оборудование.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Label"]' },
    content: {
      title: 'Оборудование',
      description: 'Оборудование, для которого открыт список операций.'
    }
  },
  // Workload Accordion
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Accordion-Workload"]'
    },
    content: {
      title: 'Загрузка оборудования',
      description:
        'Сводка загрузки по ближайшим дням. Здесь смотрят распределение работ по ресурсу и датам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Executer"]' },
    content: {
      title: 'Оборудование',
      description:
        'Название станка или другого производственного ресурса, для которого строится очередь операций и рассчитывается загрузка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Debt"]' },
    content: {
      title: 'Задолженность',
      description:
        'Столбец показывает наличие задолженности по загрузке. Есть задолженность, это значит, что есть операции, у которых дата начала работ, раньше сегодняшнего дня.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-0"]'
    },
    content: {
      title: 'Сегодная',
      description: 'Загрузка ресурса на сегодня..'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-1"]'
    },
    content: {
      title: 'Завтра',
      description: 'Загрузка ресурса на завтра.'
    }
  },
  // Filters
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Date"]' },
    content: {
      title: 'Дата',
      description: 'Дата начала планирования для выбранного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Time"]' },
    content: {
      title: 'Время',
      description: 'Время начала планирования для выбранного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Range"]' },
    content: {
      title: 'Диапазон дат',
      description: 'Фильтр работ по выбранному диапазону дат.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Settings"]' },
    content: {
      title: 'Конфигурация таблиц',
      description: 'Настройка видимости колонок таблицы.'
    }
  },
  // Search
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  // Executive Table Headers
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Drag"]' },
    content: {
      title: 'Перетаскивание',
      description:
        'Изменение порядка операций в очереди оборудования. Измененный порядок не сохраняется между сессиями..'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Popup"]' },
    content: {
      title: 'Меню действий',
      description: 'Доступные действия по выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NumberPT"]' },
    content: {
      title: '№ ПЗ',
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Equipment"]' },
    content: {
      title: 'Оборудование',
      description:
        'Название станка или другого производственного ресурса, для которого строится очередь операций и рассчитывается загрузка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateExecute"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Description"]' },
    content: {
      title: 'Описание',
      description: 'Описание или комментарий к производственному заданию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Mark"]' },
    content: {
      title: 'Создать отметку',
      description: 'Создание отметки выполнения по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип производственной сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Image"]' },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-StartTime"]' },
    content: {
      title: 'Начало работ',
      description:
        'Начало работ это самая ранняя дата начала работ на самое раннее производственное задание.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию самой последней операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]' },
    content: {
      title: 'Дата планируемой готовности',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля даты плановой готовности на операцию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DeltaTime"]' },
    content: {
      title: 'Дельта по времени',
      description: 'Разница между плановой и требуемой готовностью.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateShipment"]' },
    content: {
      title: 'Расчетное время',
      description: 'Расчетное время выполнения задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountByProductionTask"]'
    },
    content: {
      title: 'Кол-во по ПЗ',
      description: 'Заказанное по текущему ПЗ количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Remaining"]' },
    content: {
      title: 'Осталось сделать',
      description: 'Оставшееся количество отметок по текущей операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]' },
    content: {
      title: 'Время на изготовление',
      description:
        'Время производства одной операции в формате ч/мин, умноженное на оставшееся количество отметок по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Operation"]' },
    content: {
      title: 'Операции',
      description: 'Операции, связанные с сущностью.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
    content: {
      title: 'Предыдущая операция',
      description: 'Предыдущая операция маршрута.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
    },
    content: {
      title: 'Текущая операция',
      description: 'Текущая операция маршрута.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
    content: {
      title: 'Следующая операция',
      description: 'Следующая операция маршрута.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-DateExecuteMark"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Дата отметки выполнения по операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-TimeExecuteMark"]'
    },
    content: {
      title: 'Время ч/мин',
      description: 'Время, указанное в отметке выполнения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountComplitedMark"]'
    },
    content: {
      title: 'Кол-во, собрано',
      description: 'Количество, закрытое этой отметкой.'
    }
  },
  // Button
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Print"]' },
    content: {
      title: 'Печать',
      description: 'Печать текущей таблицы оборудования.'
    }
  }
];
