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
        'Производство — это раздел, который объединяет основные страницы и сводки по производственным процессам системы. Отсюда можно перейти в «Металлообработку», «Сборку», «Производственные задания», «Онлайн табло», «Онлайн табло по пз» и «Онлайн табло для МО по ПЗ Сборки». На этой же странице доступны рабочие сводки: «Загрузка оборудования», «Пользователи по производственным заданиям», «Оборудование по производственным заданиям металлообработки» и «Результаты работ».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Metal"]' },
    content: {
      title: 'Металлообработка',
      description: 'Раздел для планирования работ по деталям: операции, оборудование, исполнители и текущая загрузка участка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Assembly"]' },
    content: {
      title: 'Сборка',
      description: 'Раздел для сборочных работ по СБ и изделиям: что нужно собрать, кто делает и какая нагрузка получается.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Tasks"]' },
    content: {
      title: 'Производственные задания',
      description: 'Список ПЗ. Здесь создают задания, открывают действующие или архивные ПЗ и смотрят, какие работы в них входят.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard"]' },
    content: {
      title: 'Онлайн табло',
      description: 'Сводное табло по производству: потребность, выполненный объем, остатки и расчетная трудоемкость в одном месте.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-PT"]' },
    content: {
      title: 'Онлайн табло по ПЗ',
      description:
        'Табло в разрезе производственных заданий. Удобно, когда нужно смотреть не общий остаток, а объемы по конкретным ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-MO"]' },
    content: {
      title: 'Онлайн табло для МО',
      description: 'Табло деталей, которые нужны для сборочных ПЗ. Оно помогает заранее увидеть, какая металлообработка нужна, чтобы сборка не встала.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Workload"]' },
    content: {
      title: 'Загрузка оборудования',
      description:
        'Загрузка по ближайшим дням. Здесь видно, кто или какое оборудование занято, где есть перегруз и какие операции формируют план.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Workload-Switch"]' },
    content: {
      title: 'Переключатель типа',
      description:
        'Переключает загрузку между режимами «по оборудованию» и «по исполнителю». Так можно смотреть один и тот же план с двух сторон.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Executer"]' },
    content: {
      title: 'Оборудование / Исполнитель',
      description:
        'Станок или рабочее место, по которому показана загрузка. Сразу видно, где сосредоточена работа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Number"]' },
    content: {
      title: '№',
      description:
        'Номер строки в текущем списке. Он нужен только для удобства просмотра и меняется при фильтрации или сортировке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Operation"]' },
    content: {
      title: 'Операция',
      description:
        'Какая работа формирует загрузку: например, конкретный вид обработки или сборочной операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Debt"]' },
    content: {
      title: 'Задолженность',
      description:
        'Работы, которые уже должны были начаться или завершиться раньше выбранного периода. Если задолженность есть, это явный риск отставания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-0"]' },
    content: {
      title: 'Сегодня',
      description:
        'Загрузка на день из примера. В рабочей системе дата будет текущей, а в ячейке будет видно, сколько нормативного времени уже приходится на этот день.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-1"]' },
    content: {
      title: 'Завтра',
      description:
        'Загрузка на следующий день из примера. По таким колонкам удобно смотреть ближайший план по оборудованию или исполнителю.'
    }
  },
  // Users Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Users"]' },
    content: {
      title: 'Пользователи',
      description:
        'Сводка по сотрудникам: общий объем работ, текущая доступная загрузка и операции, которые формируют эту нагрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Switch"]' },
    content: {
      title: 'Фильтр подразделения',
      description: 'Переключает сводку между сборкой, складом и металлообработкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Print"]' },
    content: {
      title: 'Печать',
      description: 'Готовит печатную версию таблицы пользователей с текущими данными.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Actions"]' },
    content: {
      title: 'Действия',
      description:
        'Открывает действия по сотруднику, например переход к его работам в онлайн-табло.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Tabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Номер сотрудника в системе. Он помогает без ошибки выбрать исполнителя, даже если в списке есть похожие ФИО.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Name"]' },
    content: {
      title: 'ФИО',
      description: 'Сотрудник, по которому собрана нагрузка в выбранном направлении.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountPos"]' },
    content: {
      title: 'Занятость: Позиции',
      description:
        'Слева — позиции по заказам склада, справа — позиции по ПЗ. В счет попадают только работы, которые сотруднику еще предстоит выполнить.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountEntity"]' },
    content: {
      title: 'Занятость: Сущности',
      description:
        'Слева — оставшийся объем по заказам склада, справа — по ПЗ. Это именно количество деталей, сборок или изделий, а не число строк в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimeStorage"]' },
    content: {
      title: 'Занятость: Время ЗС',
      description: 'Сколько времени по нормам осталось сотруднику по заказам склада. Время считается по операциям и оставшемуся количеству.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimePT"]' },
    content: {
      title: 'Занятость: Время ПЗ',
      description: 'Сколько времени по нормам осталось сотруднику по производственным заданиям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountPos"]' },
    content: {
      title: 'Текущая занятость: Позиции',
      description: 'Работа, которую сотрудник уже может выполнять сейчас. Если операция зависит от предыдущего этапа, она появится здесь только тогда, когда до нее действительно дошла очередь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountEntity"]' },
    content: {
      title: 'Текущая занятость: Сущности',
      description: 'Работа, которую сотрудник уже может выполнять сейчас. Если операция зависит от предыдущего этапа, она появится здесь только тогда, когда до нее действительно дошла очередь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimeStorage"]' },
    content: {
      title: 'Текущая занятость: Время ЗС',
      description: 'Работа, которую сотрудник уже может выполнять сейчас. Если операция зависит от предыдущего этапа, она появится здесь только тогда, когда до нее действительно дошла очередь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimePT"]' },
    content: {
      title: 'Текущая занятость: Время ПЗ',
      description: 'Работа, которую сотрудник уже может выполнять сейчас. Если операция зависит от предыдущего этапа, она появится здесь только тогда, когда до нее действительно дошла очередь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Operations"]' },
    content: {
      title: 'Операции',
      description: 'Какие операции формируют нагрузку сотрудника. Это помогает понять не только объем, но и характер работы.'
    }
  },
  // Common Entity Tables (triggered when opening valid rows)
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Номер строки в текущем списке. Он нужен только для удобства просмотра и меняется при фильтрации или сортировке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-PTNumber"]' },
    content: {
      title: 'Номер ПЗ',
      description: 'Номер производственного задания. По нему проще всего сверять задание между разделами и быстро находить нужное ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateCreate"]' },
    content: {
      title: 'Дата создания',
      description: 'Когда ПЗ завели в системе. По этой дате видно, насколько давно задание находится в работе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description: 'Направление задания: МО для деталей и металлообработки, СБ для сборок и изделий. От этого зависит состав работ и данные в правых панелях.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Time"]' },
    content: {
      title: 'Время выполнения',
      description: 'Расчетное время по задаче. Оно помогает оценить трудоемкость выбранной работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Percent"]' },
    content: {
      title: '% выполнения',
      description: 'Процент выполнения задачи по зафиксированным отметкам и объему работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateExec"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Для ПЗ это плановый срок, к которому задание должно быть выполнено. В отметках это уже фактическая дата, когда часть работы закрыли.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Desc"]' },
    content: {
      title: 'Описание',
      description: 'Рабочий комментарий к ПЗ. Здесь обычно оставляют пояснения по партии, ограничения или другую информацию, важную для планирования.'
    }
  },
  // Equipment Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Equipment"]' },
    content: {
      title: 'Оборудование',
      description: 'Сводка по оборудованию: общая незавершенная нагрузка, текущая доступная работа и операции, которые занимают ресурс.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTask-Print"]' },
    content: {
      title: 'Печать',
      description: 'Готовит печатную версию таблицы оборудования с текущими данными.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Actions"]' },
    content: {
      title: 'Действия',
      description: 'Открывает действия по оборудованию, например переход к связанным задачам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Название станка или рабочего места. По нему выбирают ресурс и смотрят его загрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountPos"]'
    },
    content: {
      title: 'Занятость: Позиции',
      description: 'Сколько позиций сейчас дает нагрузку на оборудование. Каждая производственная позиция считается отдельно.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountEntity"]'
    },
    content: {
      title: 'Занятость: Сущности',
      description: 'Сколько деталей или других позиций еще нужно выполнить на этом оборудовании. Это объем работы, а не просто количество строк.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Workload-Time"]' },
    content: {
      title: 'Занятость: Время',
      description: 'Сколько времени по нормам займет оставшийся объем на оборудовании.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountPos"]'
    },
    content: {
      title: 'Текущая: Позиции',
      description: 'Объем, который оборудование уже может делать сейчас. Операции следующих этапов попадут сюда только после выполнения предыдущих.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountEntity"]'
    },
    content: {
      title: 'Текущая: Сущности',
      description: 'Объем, который оборудование уже может делать сейчас. Операции следующих этапов попадут сюда только после выполнения предыдущих.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Current-Time"]' },
    content: {
      title: 'Текущая: Время',
      description: 'Объем, который оборудование уже может делать сейчас. Операции следующих этапов попадут сюда только после выполнения предыдущих.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Operations"]' },
    content: {
      title: 'Операции',
      description: 'Какие операции занимают это оборудование. По ним видно, чем именно загружен ресурс.'
    }
  },
  // Results Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Results"]' },
    content: {
      title: 'Результаты работ',
      description: 'Сводка выполненных работ за выбранный период. Здесь видно, кто что закрыл и какая трудоемкость получилась по нормам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Calendar"]' },
    content: {
      title: 'Календарь',
      description: 'Выбирает период, за который нужно посмотреть результаты работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Switch"]' },
    content: {
      title: 'Фильтр типа',
      description: 'Общая сводка результатов без разделения по направлениям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Print"]' },
    content: {
      title: 'Печать',
      description: 'Готовит печатную версию отчета по результатам работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в текущей таблице результатов. Зависит от сортировки и фильтров.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Tabel"]' },
    content: {
      title: 'Табель',
      description: 'Табельный номер сотрудника в результатах работ. Нужен, чтобы точно сверить исполнителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Name"]' },
    content: {
      title: 'ФИО',
      description: 'Имя исполнителя, по которому показаны результаты работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountPos"]' },
    content: {
      title: 'Кол-во позиций',
      description: 'Сколько всего было закрыто отметками за выбранный период. Количество берется из самих отметок выполнения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountEntity"]' },
    content: {
      title: 'Кол-во сущностей',
      description: 'По скольким разным деталям, сборкам или изделиям были отметки за период. Если по одной позиции было несколько отметок, она считается один раз.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Time"]' },
    content: {
      title: 'Затраченное время',
      description:
        'Сколько времени по нормам соответствует выполненному объему за период. Количество берется из отметок, затем время суммируется по операциям сотрудника.'
    }
  }
];
