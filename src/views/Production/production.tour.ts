import { TourStep } from '@/stores/onboarding';

/**
 * @title Производство
 * @type Страница
 */
export const productionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производство',
      description:
        'Это главная страница производства. Здесь вы можете управлять производственными процессами и отслеживать их выполнение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Metal"]' },
    content: {
      title: 'Металлообработка',
      description: 'Переход к разделу металлообработки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Assembly"]' },
    content: {
      title: 'Сборка',
      description: 'Переход к разделу сборки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Tasks"]' },
    content: {
      title: 'Производственные задания',
      description: 'Управление производственными заданиями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard"]' },
    content: {
      title: 'Онлайн табло',
      description: 'Просмотр онлайн табло производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-PT"]' },
    content: {
      title: 'Онлайн табло по ПЗ',
      description:
        'Просмотр онлайн табло с группировкой по производственным заданиям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-MO"]' },
    content: {
      title: 'Онлайн табло для МО',
      description: 'Просмотр онлайн табло для металлообработки по ПЗ сборки.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Workload"]' },
    content: {
      title: 'Загрузка оборудования',
      description:
        'Таблица с информацией о загрузке оборудования и исполнителей по дням.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Workload-Switch"]' },
    content: {
      title: 'Переключатель типа',
      description:
        'Переключение между режимами "По оборудованию" и "По исполнителю".'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Executer"]' },
    content: {
      title: 'Оборудование / Исполнитель',
      description:
        'Наименование оборудования или ФИО исполнителя. При клике открывает список задач в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Number"]' },
    content: {
      title: '№',
      description:
        'Порядковый номер операции для данного оборудования/исполнителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Operation"]' },
    content: {
      title: 'Операция',
      description:
        'Название операции. При клике открывает список задач по данной операции в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-0"]' },
    content: {
      title: 'Дата',
      description:
        'Столбцы с датами. Отображают загрузку в формате: норма времени / отклонение от нормы. Зелёный цвет — норма выполнена, красный — просрочено или отклонение отрицательное. Каждый столбец соответствует определённой дате.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-1"]' },
    content: {
      title: 'Дата',
      description:
        'Следующий столбец с датой. Показывает загрузку на следующую дату.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-2"]' },
    content: {
      title: 'Дата',
      description:
        'Столбец с датой. Показывает загрузку на соответствующую дату.'
    }
  },
  // Users Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Users"]' },
    content: {
      title: 'Пользователи',
      description:
        'Раздел с информацией о загрузке пользователей производственными заданиями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Switch"]' },
    content: {
      title: 'Фильтр подразделения',
      description: 'Переключение между Металлообработкой, Сборкой и Складом.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Print"]' },
    content: {
      title: 'Печать',
      description: 'Распечатать таблицу пользователей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Actions"]' },
    content: {
      title: 'Действия',
      description:
        'В этом столбце находится меню действий для каждой строки (например, открыть онлайн табло пользователя).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Tabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Уникальный номер сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Name"]' },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountPos"]' },
    content: {
      title: 'Занятость: Позиции',
      description:
        'Количество позиций в работе (Заказы Склада / Производственные Задания).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountEntity"]' },
    content: {
      title: 'Занятость: Сущности',
      description:
        'Количество сущностей в работе (Заказы Склада / Производственные Задания).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimeStorage"]' },
    content: {
      title: 'Занятость: Время ЗС',
      description: 'Время, затраченное на Заказы Склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimePT"]' },
    content: {
      title: 'Занятость: Время ПЗ',
      description: 'Время, затраченное на Производственные Задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountPos"]' },
    content: {
      title: 'Текущая занятость: Позиции',
      description: 'Количество позиций, выполняемых в данный момент.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountEntity"]' },
    content: {
      title: 'Текущая занятость: Сущности',
      description: 'Количество сущностей, выполняемых в данный момент.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimeStorage"]' },
    content: {
      title: 'Текущая занятость: Время ЗС',
      description: 'Время выполнения текущих Заказов Склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimePT"]' },
    content: {
      title: 'Текущая занятость: Время ПЗ',
      description: 'Время выполнения текущих Производственных Заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Operations"]' },
    content: {
      title: 'Операции',
      description: 'Текущие выполняемые операции.'
    }
  },
  // Common Entity Tables (triggered when opening valid rows)
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Номер строки в списке задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-PTNumber"]' },
    content: {
      title: 'Номер ПЗ',
      description: 'Уникальный номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateCreate"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата, когда было создано производственное задание.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип задания: Сборка или Металлообработка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Time"]' },
    content: {
      title: 'Время выполнения',
      description: 'Плановое или фактическое время выполнения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Percent"]' },
    content: {
      title: '% выполнения',
      description: 'Прогресс выполнения задания в процентах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateExec"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Дата фактического или планируемого выполнения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Desc"]' },
    content: {
      title: 'Описание',
      description: 'Подробное описание производственного задания.'
    }
  },
  // Equipment Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Equipment"]' },
    content: {
      title: 'Оборудование',
      description: 'Раздел с информацией о загрузке оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTask-Print"]' },
    content: {
      title: 'Печать',
      description: 'Распечатать таблицу оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Actions"]' },
    content: {
      title: 'Действия',
      description: 'Меню действий для оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Название единицы оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountPos"]'
    },
    content: {
      title: 'Занятость: Позиции',
      description: 'Количество позиций, назначенных на оборудование.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountEntity"]'
    },
    content: {
      title: 'Занятость: Сущности',
      description: 'Количество сущностей, назначенных на оборудование.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Workload-Time"]' },
    content: {
      title: 'Занятость: Время',
      description: 'Общее время загрузки оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountPos"]'
    },
    content: {
      title: 'Текущая: Позиции',
      description: 'Количество позиций, обрабатываемых в данный момент.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountEntity"]'
    },
    content: {
      title: 'Текущая: Сущности',
      description: 'Количество сущностей, обрабатываемых в данный момент.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Current-Time"]' },
    content: {
      title: 'Текущая: Время',
      description: 'Время выполнения текущих операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Operations"]' },
    content: {
      title: 'Операции',
      description: 'Операции, выполняемые на оборудовании в данный момент.'
    }
  },
  // Results Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Results"]' },
    content: {
      title: 'Результаты работ',
      description: 'Отчет о выполненных работах за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Calendar"]' },
    content: {
      title: 'Календарь',
      description: 'Выберите диапазон дат для формирования отчета.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Switch"]' },
    content: {
      title: 'Фильтр типа',
      description: 'Выберите тип производства или склад.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Print"]' },
    content: {
      title: 'Печать',
      description: 'Распечатать отчет.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Tabel"]' },
    content: {
      title: 'Табель',
      description: 'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Name"]' },
    content: {
      title: 'ФИО',
      description: 'ФИО сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountPos"]' },
    content: {
      title: 'Кол-во позиций',
      description: 'Общее количество выполненных позиций за период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountEntity"]' },
    content: {
      title: 'Кол-во сущностей',
      description: 'Общее количество выполненных сущностей за период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Time"]' },
    content: {
      title: 'Затраченное время',
      description:
        'Суммарное время, затраченное сотрудником за выбранный период.'
    }
  }
];
