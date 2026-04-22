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
      description: 'Таблица с информацией по загрузке сотрудника по дням.'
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
        'ФИО сотрудника. При клике открывается список задач для выбранного сотрудника в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Debt"]' },
    content: {
      title: 'Задолжность',
      description:
        'Столбец показывает наличие задолженности по загрузке. Есть задолженность, это значит, что есть операции, у которых дата начала работ, раньше сегодняшнего дня .'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-0"]'
    },
    content: {
      title: 'Дата',
      description:
        'Столбцы с датами. Отображают загрузку в формате: норма времени / дельта. Зелёный — дельта положительная и производство укладывается в срок, красный — просрочено.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-1"]'
    },
    content: {
      title: 'Дата',
      description: 'Загрузка по следующим дням.'
    }
  },
  // Filters
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Date"]' },
    content: {
      title: 'Дата и время начала работ',
      description: 'Здесь можно установить дату и время начала работ по сотруднику.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Range"]' },
    content: {
      title: 'Фильтр по дате начала работ',
      description: 'Выбор диапазона дат для фильтрации заданий по дате начала работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Settings"]' },
    content: {
      title: 'Конфигурация столбцов',
      description: 'Настройка отображения столбцов в таблице. Здесь можно выбрать, какие столбцы отображать, а какие скрывать.'
    }
  },
  // Search
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поле для поиска по обозначению и наименованию.'
    }
  },
  // Executive Table Headers
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Drag"]' },
    content: {
      title: 'Перетаскивание',
      description: 'Поле для изменения приоритета задач. Функционал отключен'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Popup"]' },
    content: {
      title: 'Меню действий',
      description: 'При клике по троеточию доступно открытие модальных окон Список заказов, ПЗ по родителям.'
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
      description: 'ФИО сотрудника, который назначен на выполнение операции. Можно изменить на другого сотрудника, который доступен для выполнения данной операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateExecute"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Дата выполнения ПЗ, она указывается при создании ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Description"]' },
    content: {
      title: 'Описание',
      description: 'Описание, которое указано при создании ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Mark"]' },
    content: {
      title: 'Создать отметку',
      description: 'Позволяет создать отметку о выполнении для операции.'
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
      description: 'Обозначение сущности. Необходимо для удобного поиска сущностей с одинаковым или похожим названием. Уникальное поле.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности. При клике открывается модальное окно Краткая информация о сборочной единице или изделии(в зависимости от типа сущности).'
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
      description: 'Дата, к которой операция должна быть готова. Устанавливается исходя из даты начала работ следующей операции. Если это последняя операция, то выбирается из даты начала работ первой операции родителя или даты плановой готовности склада, что наступит раньше'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]' },
    content: {
      title: 'Дата планируемой готовности',
      description: 'Дата и время, к которой операция будет выполнена на производстве. Рассчитывается на основе даты начала работ и времени на выполнение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DeltaTime"]' },
    content: {
      title: 'Дельта по времени',
      description: 'Разница между Датой планируемой готовности и Датой требуемой готовности. Показывает, насколько раньше или позже операция будет готова по сравнению с планом.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountByProductionTask"]'
    },
    content: {
      title: 'Кол-во заказанное по ПЗ',
      description: 'Количество, заказанное по производственному заданию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Remaining"]' },
    content: {
      title: 'Осталось сделать',
      description: 'Оставшееся количество для изготовления с учетом отметок о выполнении.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]' },
    content: {
      title: 'Время на изготовление',
      description: 'Время на выполнение операции в часах/минутах. Расчитывается исходя из количества, которое заказано на производстве и времени на выполнение операции технологического процесса'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Operation"]' },
    content: {
      title: 'Операции',
      description: 'Количество операций в технологическом процессе. При клике открывается модальное окно производственный путь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
    content: {
      title: 'Предыдущая операция',
      description: 'Информация о предыдущей операции технологического процесса. При клике на название операции открывается модальное окно ПЗ по операциям'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
    },
    content: {
      title: 'Текущая операция',
      description: 'Информация о текущей операции технологического процесса.  При клике на название операции открывается модальное окно ПЗ по операциям'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
    content: {
      title: 'Следующая операция',
      description: 'Информация о следующей операции технологического процесса.  При клике на название операции открывается модальное окно ПЗ по операциям'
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
      description: 'Количество выполненных отметок.'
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
