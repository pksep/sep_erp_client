import { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания для пользователя
 * @type Страница
 */
export const taskByUserTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания для пользователя',
      description:
        'Страница отображает список производственных заданий, назначенных на выбранного сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Label"]' },
    content: {
      title: 'Сотрудник',
      description:
        'ФИО выбранного сотрудника, для которого отображаются задания.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Accordion-Workload"]' },
    content: {
      title: 'Загрузка оборудования',
      description: 'Аккордеон с таблицей загрузки сотрудника по дням.'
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
      title: 'Исполнитель',
      description:
        'ФИО сотрудника. При клике открывает список задач в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Debt"]' },
    content: {
      title: 'Задолжность',
      description:
        'Столбец показывает наличие задолженности по загрузке. Красный — есть задолженность.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-0"]'
    },
    content: {
      title: 'Дата',
      description:
        'Столбцы с датами. Отображают загрузку в формате: норма времени / отклонение. Зелёный — норма выполнена, красный — просрочено.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-1"]'
    },
    content: {
      title: 'Дата',
      description: 'Следующий столбец с датой загрузки.'
    }
  },
  // Filters
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Date"]' },
    content: {
      title: 'Дата',
      description: 'Выбор даты для фильтрации заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Time"]' },
    content: {
      title: 'Время',
      description: 'Выбор времени для фильтрации заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Range"]' },
    content: {
      title: 'Диапазон дат',
      description: 'Выбор диапазона дат для фильтрации заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Settings"]' },
    content: {
      title: 'Конфигурация таблиц',
      description: 'Настройка отображения таблиц.'
    }
  },
  // Search
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поле для поиска по обозначению и наименованию изделия.'
    }
  },
  // Executive Table Headers
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Drag"]' },
    content: {
      title: 'Перетаскивание',
      description: 'Поле для перетаскивания задач между строками.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Popup"]' },
    content: {
      title: 'Меню действий',
      description: 'Открывает меню с дополнительными действиями для задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер задачи в списке.'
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
      title: 'Исполнитель',
      description: 'ФИО сотрудника, назначенного на задачу. Можно изменить.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateExecute"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Дата выполнения задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Description"]' },
    content: {
      title: 'Описание',
      description: 'Описание задачи или позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Mark"]' },
    content: {
      title: 'Создать отметку',
      description: 'Позволяет создать отметку для позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип изделия: Д (деталь), ИЗД (изделие), СБ (сборка).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Image"]' },
    content: {
      title: 'Изображение',
      description: 'Изображение изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование изделия. При клике открывает карточку изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Time"]' },
    content: {
      title: 'Время изг. дефицитных',
      description: 'Время изготовления дефицитных деталей/сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-StartTime"]' },
    content: {
      title: 'Начало работ',
      description: 'Дата и время начала работ по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности',
      description: 'Дата, к которой операция должна быть готова.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]' },
    content: {
      title: 'Дата планируемой готовности',
      description: 'Планируемая дата готовности операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DeltaTime"]' },
    content: {
      title: 'Дельта по времени',
      description: 'Разница между плановым и фактическим временем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateShipment"]' },
    content: {
      title: 'Расчетное время',
      description: 'Расчетное время выполнения в часах/минутах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountByProductionTask"]'
    },
    content: {
      title: 'Кол-во по ПЗ',
      description: 'Количество, заказанное по производственному заданию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Remaining"]' },
    content: {
      title: 'Осталось сделать',
      description: 'Оставшееся количество для изготовления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]' },
    content: {
      title: 'Время на изготовление',
      description: 'Время на изготовление в часах/минутах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Operation"]' },
    content: {
      title: 'Операции',
      description: 'Количество операций. При клике открывает список операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
    content: {
      title: 'Предыдущая операция',
      description: 'Информация о предыдущей операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
    },
    content: {
      title: 'Текущая операция',
      description: 'Информация о текущей операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
    content: {
      title: 'Следующая операция',
      description: 'Информация о следующей операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-MarkOfCompletion"]'
    },
    content: {
      title: 'Отметки о выполнении',
      description: 'Столбцы с отметками о выполнении: дата, время, количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-DateExecuteMark"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Дата исполнения отметки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-TimeExecuteMark"]'
    },
    content: {
      title: 'Время ч/мин',
      description: 'Время выполнения отметки в часах/минутах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountComplitedMark"]'
    },
    content: {
      title: 'Кол-во, собрано',
      description: 'Количество собранных/изготовленных деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByUser-PrintButton"]'
    },
    content: {
      title: 'Печать',
      description: 'Кнопка для печати списка задач.'
    }
  }
];
