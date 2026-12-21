import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственный путь сборки
 * @type Modal
 */
export const modalOperationPathTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Main"]' },
    content: {
      title: 'Производственный путь',
      description:
        'В карточке производственного пути показан ход сборки. Здесь собраны заказы, операции, отметки о выполнении и сведения о комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-Operation"]'
    },
    content: {
      title: 'Операция',
      description:
        'Операция, из которой открыт производственный путь. При открытии без указания операции показана первая операция технологического процесса. Если операций нет, отображается прочерк.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-Executer"]'
    },
    content: {
      title: 'Исполнитель',
      description:
        'Исполнитель отображаемой операции. Когда изменение доступно, можно выбрать другого исполнителя из списка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-ExecuterFilter"]'
    },
    content: {
      title: 'Выбор исполнителя',
      description:
        'Открывает список сотрудников для назначения или замены исполнителя отображаемой операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description:
        'Остаток заказа склада: заказанное количество минус изготовленное. Выбор ПЗ не меняет это значение.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-OrderedByProductionTask"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Количество по выбранному производственному заданию. Без выбранного ПЗ показано общее количество по связанным ПЗ. Если данные отсутствуют, показан прочерк.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-Name"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-RequiredQuantity"]'
    },
    content: {
      title: 'Необходимое кол-во',
      description:
        'Количество единиц сущности по выбранному ПЗ, а при выборе заказов склада — суммарно по этим заказам.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-ComplectationReadiness"]'
    },
    content: {
      title: 'Уровень готовности к комплектации по ПЗ',
      description:
        'Для каждой дочерней сущности определяется процент покрытия потребности по ПЗ свободным остатком, максимум 100%. Показатель равен среднему значению этих процентов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-Selection"]'
    },
    content: {
      title: 'Таблица заказов',
      description:
        'ПЗ, заказы склада и заказы покупателей текущей производственной сущности. Выбор ПЗ определяет количество и отметки в производственном пути. Флажок в заголовке «Заказы склада» возвращает общий производственный путь.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-Checkbox"]'
    },
    content: {
      title: 'Выбор заказа',
      description:
        'Флажок выбирает одно ПЗ. Флажок в заголовке «Заказы склада» отображает общий производственный путь. У отдельных заказов склада и покупателей флажки недоступны.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-Drag"]'
    },
    content: {
      title: 'Перетаскивание',
      description:
        'Перемещение производственного задания за значок меняет его место в очереди и пересчитывает даты. Заказы склада и покупателей остаются на своих местах.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-Popover"]'
    },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступны: «Разделить ПЗ».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-OrderNumber"]'
    },
    content: {
      title: '№ заказа',
      description:
        'Номер производственного задания или заказа. По номеру открывается соответствующая карточка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-CreationDate"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания или заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-RequiredReadyTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым производственная позиция должна быть готова по производственному заданию или заказу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-OrderedQuantity"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description:
        'Необходимое количество по производственному заданию или заказу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-Status"]'
    },
    content: {
      title: 'Статус',
      description:
        'Статус готовности: «Готово» или «Не готово». Для ПЗ учитывается выполнение всех операций текущей производственной сущности, для заказа склада — заказанного количества, для заказа покупателя — отсутствие дефицита.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-ProductionTasks"]'
    },
    content: {
      title: 'Производственные задания',
      description:
        'Выбор ПЗ показывает его количество, готовность и отметки. При открытии из ПЗ задание выбирается автоматически.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathOrders-Stock"]'
    },
    content: {
      title: 'Заказы склада',
      description:
        'Флажок в заголовке возвращает общий производственный путь по заказам склада. В скобках показано общее количество по видимым заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathOrders-Shipments"]'
    },
    content: {
      title: 'Заказы покупателей',
      description:
        'Заказы покупателей, в которых используется текущая производственная позиция. По номеру открывается карточка заказа. Выбор, перемещение и разделение этих строк недоступны.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathTasks-Retry"]'
    },
    content: {
      title: 'Повторить загрузку ПЗ',
      description: 'Повторяет загрузку производственных заданий после ошибки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathOrders-Retry"]'
    },
    content: {
      title: 'Повторить загрузку заказов',
      description:
        'Повторяет загрузку заказов склада и покупателей после ошибки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="Information-Media"]'
    },
    content: {
      title: 'Медиа',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Table"]'
    },
    content: {
      title: 'Производственный путь',
      description:
        'В таблице показаны операции активного технологического процесса и отметки выполнения. Выбранное ПЗ определяет количество и состав отметок.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Column-Operacii-4"]'
    },
    content: {
      title: 'Операции',
      description: 'Операции технологического процесса сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-User"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'Исполнитель операции или её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Equipment"]'
    },
    content: {
      title: 'Оборудование',
      description: 'Оборудование операции или её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Column-NachaloRabotPoOperacii-5"]'
    },
    content: {
      title: 'Начало работ по операции',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">Дата и время</a> начала текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-WorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" class="link">Разница</a> между началом текущей операции и готовностью необходимых сущностей или предыдущей операции, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-CalculatedStartTime"]'
    },
    content: {
      title: 'Расчётная дата начала работ',
      description:
        'Дата начала операции, рассчитанная обратным планированием от даты готовности с учётом нормы времени и рабочих часов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-RequiredTime"]'
    },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time-by-operation" target="_blank" class="link">Дата и время</a>, к которым текущая операция должна быть завершена. Срок определяется потребностью следующей операции, родительского ПЗ или связанного заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-PlannedTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description:
        'Дата и время окончания текущей операции.<br><br>Формула: Начало работ по операции + Время выполнения операции.<br><br>Расчёт учитывает рабочий календарь оборудования или исполнителя. Для разделённой операции берётся количество её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-TimePerUnit"]'
    },
    content: {
      title: 'Норма вр., на 1 шт, чч:мм',
      description: 'Норма времени операции для одной штуки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-TotalTime"]'
    },
    content: {
      title: 'Норма вр., Итого чч:мм',
      description:
        'Норма времени для количества выбранного ПЗ или остатка заказа склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-RemainingTime"]'
    },
    content: {
      title: 'Осталось в нормо чч:мм',
      description: 'Норма времени на оставшееся по операции количество.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Readiness"]'
    },
    content: {
      title: 'Готовность в %',
      description:
        'Доля сделанного количества от выбранного ПЗ или складского заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Completed"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'Количество единиц, изготовленных по операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-RemainingQuantity"]'
    },
    content: {
      title: 'Осталось сделать, шт.',
      description:
        'Остаток по операции для выбранного ПЗ или складского заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-MarksGroup"]'
    },
    content: {
      title: 'Отметки',
      description:
        'В блоке показаны дата исполнения, выполненное количество и исполнитель каждой отметки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-MarkActions"]'
    },
    content: {
      title: 'Действия с отметкой',
      description:
        'В меню по троеточию доступны: «Примечание» и, при наличии разрешения, «Перенести в архив».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-MarkDate"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-MarkQuantity"]'
    },
    content: {
      title: 'Кол-во сделано, шт.',
      description: 'Количество, указанное в отметке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-MarkExecutor"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'ФИО исполнителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathResource-Split"]'
    },
    content: {
      title: 'Разделить операцию',
      description:
        'Кнопка «+» открывает разделение выбранной операции между исполнителями и оборудованием. После сохранения данные производственного пути обновляются.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathResource-UserFilter"]'
    },
    content: {
      title: 'Выбор исполнителя',
      description:
        'Открывает список сотрудников для этой операции или её части. Повторное назначение сотрудника на части одной сборочной операции недоступно.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathResource-EquipmentFilter"]'
    },
    content: {
      title: 'Выбор оборудования',
      description:
        'Открывает список оборудования для этой операции или её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathInfo-Table"] [data-tour-id="OperationPathStartTimeControl-Edit"]'
    },
    content: {
      title: 'Изменить начало работ',
      description:
        'Календарь открывает выбор даты и времени для автоматического типа расчёта.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationPath-AdditionalProcess"]'
    },
    content: {
      title: 'Остальной технологический процесс',
      description:
        'Таблица операций по производственным заданиям текущей производственной сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationPathAdditionalProcess-NoProductionTask"]'
    },
    content: {
      title: 'Нет производственных заданий',
      description:
        'Если у производственной сущности нет связанных ПЗ, здесь показано сообщение об их отсутствии.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-Pz-1"]'
    },
    content: {
      title: '№ ПЗ',
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-OrderedByPt"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Количество позиции в производственном задании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-NaimenovanieOperacii-2"]'
    },
    content: {
      title: 'Наименование операции',
      description: 'Наименование операции производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-User"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'Исполнитель операции или её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Оборудование',
      description: 'Оборудование операции или её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-VremyaVypolneniya1ShtChMin-4"]'
    },
    content: {
      title: 'Время выполнения 1 шт чч:мм',
      description: 'Норма времени на изготовление одной штуки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-SdelanoPoPz-5"]'
    },
    content: {
      title: 'Сделано по ПЗ',
      description:
        'Количество единиц, изготовленных по этой операции производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-RaschetnoeNachaloRabot-6"]'
    },
    content: {
      title: 'Расчётное начало работ',
      description:
        'Дата начала операции в ПЗ, рассчитанная обратным планированием от даты готовности с учётом нормы времени и рабочих часов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-NachaloRabotPoOperacii-7"]'
    },
    content: {
      title: 'Начало работ по операции',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">Дата и время</a> начала текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-ReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" class="link">Разница</a> между началом текущей операции и готовностью необходимых сущностей или предыдущей операции, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-RequiredTime"]'
    },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time-by-operation" target="_blank" class="link">Дата и время</a>, к которым текущая операция должна быть завершена. Срок определяется потребностью следующей операции, родительского ПЗ или связанного заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Column-RaschetnayaDataIzgotovleniyaNaOperaciyuNaOperaciyu-8"]'
    },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description:
        'Дата и время окончания текущей операции.<br><br>Формула: Начало работ по операции + Время выполнения операции.<br><br>Расчёт учитывает рабочий календарь оборудования или исполнителя. Для разделённой операции берётся количество её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемой датой готовности и расчётной датой изготовления текущей операции, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Дата требуемой готовности на операцию − Расчётная дата изготовления на операцию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Filter-Vybrat-2"]'
    },
    content: {
      title: 'Выбор исполнителя',
      description:
        'Открывает список сотрудников для этой операции или её части. Повторное назначение сотрудника на части одной сборочной операции недоступно.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Main"] [data-tour-id="OperationByPTTable-Filter-Vybrat-1"]'
    },
    content: {
      title: 'Выбор оборудования',
      description:
        'Открывает список оборудования для этой операции или её части.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-AdditionalProcess"] [data-tour-id="OperationPathStartTimeControl-Edit"]'
    },
    content: {
      title: 'Изменить начало работ',
      description:
        'Календарь открывает выбор даты и времени для автоматического типа расчёта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Cbeds"]' },
    content: {
      title: 'Сборки',
      description:
        'Раздел содержит таблицу сборочных единиц с их готовностью, потребностью и дефицитом.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сборки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование сборочной единицы. При наличии доступа по нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-ProcentVypolneniya-4"]'
    },
    content: {
      title: 'Процент готовности комплектации',
      description:
        'Доля потребности родителя, покрытая доступным остатком и уже собранными для него наборами.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-ProductionCompletion"]'
    },
    content: {
      title: 'Процент выполнения',
      description:
        'Доля потребности текущего родителя, покрытая по данным сводной таблицы для выбранного ПЗ. Без выбранного ПЗ рассчитывается по общему дефициту комплектующего по заказам склада этого родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-CalculatedProductionDate"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Начало последней операции + время её выполнения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемой датой готовности и расчётной датой изготовления сборки, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Требуемая дата изготовления − Расчётная дата изготовления.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-TrebuemoeDataIzgotovleniya-8"]'
    },
    content: {
      title: 'Требуемая дата изготовления',
      description:
        'Дата и время, к которым сборка должна быть изготовлена для обеспечения потребности, закреплённой за ПЗ.<br><br>Определяется по самому раннему из связанных сроков: расчётному началу работ родительского ПЗ или указанной в заказе склада дате требуемой готовности склада.<br><br>Если собственного срока ещё нет, показывается расчётное начало первой операции открытого родителя — даже без запуска сборки в производство и при полном наличии на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"]'
    },
    content: {
      title: 'Кол-во на 1 СБ',
      description: 'Количество компонента на одну сборочную единицу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"]'
    },
    content: {
      title: 'Свободное кол-во',
      description:
        'Количество на складе за вычетом количества в наборах. При выбранном ПЗ для сборочных единиц и деталей учитывается остаток, выделенный на это задание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description:
        'Количество компонента, необходимое по выбранному производственному заданию или заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Недостающее количество для выбранного производственного задания, а без него — по заказам склада. Дефицит показан со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description: 'Количество компонента, необходимое по заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"]'
    },
    content: {
      title: 'Дефицит всего',
      description:
        'Недостающее количество с учётом остатка на складе, минимального запаса и потребности. Дефицит показан со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Cbeds"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: tourActionDescriptions.customerOrdersDemand
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Detals"]' },
    content: {
      title: 'Детали',
      description:
        'Раздел содержит таблицу деталей с их готовностью, потребностью и дефицитом.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. При наличии доступа по нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-ProcentVypolneniya-4"]'
    },
    content: {
      title: 'Процент готовности комплектации',
      description:
        'Доля потребности родителя, покрытая доступным остатком и уже собранными для него наборами.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-ProductionCompletion"]'
    },
    content: {
      title: 'Процент выполнения',
      description:
        'Доля потребности текущего родителя, покрытая по данным сводной таблицы для выбранного ПЗ. Без выбранного ПЗ рассчитывается по общему дефициту комплектующего по заказам склада этого родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-CalculatedProductionDate"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Начало последней операции + время её выполнения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемой датой готовности и расчётной датой изготовления детали, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Требуемая дата изготовления − Расчётная дата изготовления.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-TrebuemoeDataIzgotovleniya-8"]'
    },
    content: {
      title: 'Требуемая дата изготовления',
      description:
        'Дата и время, к которым деталь должна быть изготовлена для обеспечения потребности, закреплённой за ПЗ.<br><br>Определяется по самому раннему из связанных сроков: назначенному началу работ родительского ПЗ или указанной в заказе склада дате требуемой готовности склада.<br><br>Если собственного срока ещё нет, показывается назначенное начало первой операции открытого родителя — даже без запуска детали в производство и при полном наличии на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"]'
    },
    content: {
      title: 'Кол-во на 1 СБ',
      description: 'Количество компонента на одну сборочную единицу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"]'
    },
    content: {
      title: 'Свободное кол-во',
      description:
        'Количество на складе за вычетом количества в наборах. При выбранном ПЗ для сборочных единиц и деталей учитывается остаток, выделенный на это задание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description:
        'Количество компонента, необходимое по выбранному производственному заданию или заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Недостающее количество для выбранного производственного задания, а без него — по заказам склада. Дефицит показан со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description: 'Количество компонента, необходимое по заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"]'
    },
    content: {
      title: 'Дефицит всего',
      description:
        'Недостающее количество с учётом остатка на складе, минимального запаса и потребности. Дефицит показан со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Detals"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: tourActionDescriptions.customerOrdersDemand
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Materials"]' },
    content: {
      title: 'Материалы',
      description:
        'Раздел содержит таблицу покупных и расходных материалов с остатками, потребностью и дефицитом.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование материала. При наличии доступа по нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-Ei-5"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PlaniruemayaDataPrihoda-6"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Самая ранняя планируемая дата прихода материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"]'
    },
    content: {
      title: 'Кол-во на 1 СБ',
      description: 'Количество компонента на одну сборочную единицу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"]'
    },
    content: {
      title: 'Свободное кол-во',
      description:
        'Количество на складе за вычетом количества в наборах. При выбранном ПЗ для сборочных единиц и деталей учитывается остаток, выделенный на это задание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description:
        'Количество компонента, необходимое по выбранному производственному заданию или заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"]'
    },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        'Недостающее количество для выбранного производственного задания, а без него — по заказам склада. Дефицит показан со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description: 'Количество компонента, необходимое по заказам склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"]'
    },
    content: {
      title: 'Дефицит всего',
      description:
        'Недостающее количество с учётом остатка на складе, минимального запаса и потребности. Дефицит показан со знаком минус.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOperationPath-Materials"] [data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: tourActionDescriptions.customerOrdersDemand
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно производственного пути.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Refresh"]' },
    content: {
      title: 'Обновить',
      description:
        'Обновляет сведения производственного пути и сохраняет текущее выбранное ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Print"]' },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-Export"]' },
    content: {
      title: 'Экспорт в EXCEL',
      description: tourActionDescriptions.exportDirectly
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-History"]' },
    content: {
      title: 'История изменений',
      description: 'Открывает историю изменений производственной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperationPath-AddMark"]' },
    content: {
      title: 'Добавить отметку',
      description:
        'Открывает окно создания отметки о выполнении выбранной операции.'
    }
  }
];
