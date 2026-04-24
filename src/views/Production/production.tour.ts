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
        'Раздел объединяет основные страницы и сводки по производству. Отсюда переходят в «Металлообработку», «Сборку», «Производственные задания», «Онлайн табло» и «Онлайн табло по ПЗ», а ниже смотрят загрузку, сводки по сотрудникам и оборудованию, а также результаты работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Metal"]' },
    content: {
      title: 'Металлообработка',
      description:
        'Раздел по металлообработке деталей. Здесь смотрят «Заказано по ПЗ», «Заказано», «Готовность в %», «Время на изготовление» и «Отходы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Assembly"]' },
    content: {
      title: 'Сборка',
      description:
        'Раздел по сборке СБ и изделий. Здесь смотрят «Заказано», «Готово к комплектации», «Готовность в %», «Время на изготовление» и «Готовность к сборке».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Tasks"]' },
    content: {
      title: 'Производственные задания',
      description:
        'Раздел производственных заданий. По ПЗ смотрят «Заказано», «Запланировано по ПЗ», «Доступ к планированию по ПЗ», «Операции», «Готовность в %», «Дефицит» и время изготовления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Сводное табло по сущностям. Здесь смотрят «Заказано по ПЗ», «Заказано», «Готово к комплектации», а в операциях время показывается для 1 шт., всего объема и оставшегося объема.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-PT"]' },
    content: {
      title: 'Онлайн табло по ПЗ',
      description:
        'Табло в разрезе производственных заданий. Здесь смотрят «Заказано по ПЗ», «Заказано по всем ПЗ», «Заказано», а по операциям время показывается для 1 шт., всего по ПЗ и остатка по ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-MO"]' },
    content: {
      title: 'Онлайн табло для МО',
      description:
        'Табло деталей, необходимых для сборочных ПЗ. Здесь смотрят потребность в металлообработке под сборочные задания.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Workload"]' },
    content: {
      title: 'Загрузка оборудования',
      description:
        'Сводка загрузки по ближайшим дням. Здесь смотрят распределение работ по ресурсам и датам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Workload-Switch"]' },
    content: {
      title: 'Переключатель типа',
      description:
        'Переключает режим сводки между оборудованием и исполнителями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Executer"]' },
    content: {
      title: 'Оборудование / Исполнитель',
      description:
        'Ресурс, по которому построена строка загрузки: оборудование или исполнитель.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Number"]' },
    content: {
      title: '№',
      description:
        'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Operation"]' },
    content: {
      title: 'Операция',
      description:
        'Операция, которая формирует загрузку ресурса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Debt"]' },
    content: {
      title: 'Задолженность',
      description:
        'Объем просроченной нагрузки, перенесенной в текущий период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-0"]' },
    content: {
      title: 'Сегодня',
      description:
        'Загрузка ресурса на текущую дату.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-1"]' },
    content: {
      title: 'Завтра',
      description:
        'Загрузка ресурса на следующую дату планирования.'
    }
  },
  // Users Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Users"]' },
    content: {
      title: 'Пользователи',
      description:
        'Сводка по сотрудникам. Здесь смотрят общую и текущую занятость пользователей по ПЗ и ЗС.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Switch"]' },
    content: {
      title: 'Фильтр подразделения',
      description:
        'Переключает сводку по выбранному подразделению.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Печать текущей таблицы пользователей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Actions"]' },
    content: {
      title: 'Действия',
      description:
        'Доступные действия по выбранному сотруднику.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Tabel"]' },
    content: {
      title: 'Табельный номер',
      description:
        'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Name"]' },
    content: {
      title: 'ФИО',
      description: 'ФИО исполнителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountPos"]' },
    content: {
      title: 'Занятость: Позиции',
      description:
        'Количество уникальных позиций ПЗ и ЗС, в которых пользователь назначен ответственным.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountEntity"]' },
    content: {
      title: 'Занятость: Сущности',
      description:
        'Суммарное количество изделий и других единиц продукции во всех ПЗ и ЗС, где участвует пользователь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimeStorage"]' },
    content: {
      title: 'Занятость: Время ЗС',
      description:
        'Сумма времени, необходимого для закрытия потребностей склада: время операции, умноженное на остаток отметок до закрытия ЗС.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimePT"]' },
    content: {
      title: 'Занятость: Время ПЗ',
      description:
        'Сумма времени, необходимого для закрытия текущих операций во всех ПЗ: время операции, умноженное на остаток отметок до закрытия ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountPos"]' },
    content: {
      title: 'Текущая занятость: Позиции',
      description:
        'Количество уникальных заказов, по которым текущая операция уже доступна для работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountEntity"]' },
    content: {
      title: 'Текущая занятость: Сущности',
      description:
        'Количество единиц продукции, которые уже прошли предыдущий этап обработки и ждут обработки текущим пользователем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimeStorage"]' },
    content: {
      title: 'Текущая занятость: Время ЗС',
      description:
        'Время, необходимое для закрытия доступных складских сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimePT"]' },
    content: {
      title: 'Текущая занятость: Время ПЗ',
      description:
        'Время, оставшееся для выполнения доступных сущностей по текущим ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Operations"]' },
    content: {
      title: 'Операции',
      description:
        'Группировка данных по типу операции, показывающая работу, доступную для выполнения прямо сейчас.'
    }
  },
  // Common Entity Tables (triggered when opening valid rows)
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-PTNumber"]' },
    content: {
      title: 'Номер ПЗ',
      description:
        'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateCreate"]' },
    content: {
      title: 'Дата создания',
      description:
        'Дата создания производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description:
        'Тип производственного задания: МО или СБ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Time"]' },
    content: {
      title: 'Время выполнения',
      description:
        'Расчетное время выполнения задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Percent"]' },
    content: {
      title: '% выполнения',
      description:
        'Процент выполнения задачи по отметкам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateExec"]' },
    content: {
      title: 'Дата выполнения',
      description:
        'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Desc"]' },
    content: {
      title: 'Описание',
      description:
        'Описание или комментарий к производственному заданию.'
    }
  },
  // Equipment Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Equipment"]' },
    content: {
      title: 'Оборудование',
      description:
        'Сводка по станкам и другому оборудованию металлообработки. Здесь показывают общую и текущую загрузку ресурса, а также операции, закрепленные за ним.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTask-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Печать текущей таблицы оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Actions"]' },
    content: {
      title: 'Действия',
      description:
        'Доступные действия по выбранному оборудованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Название станка или другого производственного ресурса, для которого строится очередь операций и рассчитывается загрузка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountPos"]'
    },
    content: {
      title: 'Занятость: Позиции',
      description:
        'Количество производственных позиций, операции которых сейчас закреплены за этим оборудованием.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountEntity"]'
    },
    content: {
      title: 'Занятость: Сущности',
      description:
        'Количество единиц продукции, которое еще должно пройти операции на этом оборудовании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Workload-Time"]' },
    content: {
      title: 'Занятость: Время',
      description:
        'Суммарное время, необходимое для выполнения всех операций, закрепленных за этим оборудованием.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountPos"]'
    },
    content: {
      title: 'Текущая: Позиции',
      description:
        'Количество позиций, операции по которым уже доступны для выполнения на этом оборудовании прямо сейчас.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountEntity"]'
    },
    content: {
      title: 'Текущая: Сущности',
      description:
        'Количество единиц продукции, которые уже прошли предыдущие этапы и готовы к обработке на этом оборудовании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Current-Time"]' },
    content: {
      title: 'Текущая: Время',
      description:
        'Время, необходимое для выполнения операций, которые уже доступны для запуска на этом оборудовании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Operations"]' },
    content: {
      title: 'Операции',
      description:
        'Операции металлообработки, которые закреплены за этим ресурсом и формируют его очередь и загрузку.'
    }
  },
  // Results Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Results"]' },
    content: {
      title: 'Результаты работ',
      description:
        'Сводка выполненных работ за период. Здесь считают время по отметкам: время на 1 шт., время за партию и общее время по прикрепленной операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Calendar"]' },
    content: {
      title: 'Календарь',
      description:
        'Период, за который показаны результаты работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Switch"]' },
    content: {
      title: 'Фильтр типа',
      description: 'Фильтр направления для сводки результатов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Print"]' },
    content: {
      title: 'Печать',
      description: 'Печать текущего отчета по результатам работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Tabel"]' },
    content: {
      title: 'Табель',
      description:
        'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Name"]' },
    content: {
      title: 'ФИО',
      description: 'ФИО исполнителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountPos"]' },
    content: {
      title: 'Кол-во позиций',
      description:
        'Количество позиций, закрытых отметками за период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountEntity"]' },
    content: {
      title: 'Кол-во сущностей',
      description:
        'Количество сущностей, по которым были отметки за период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Time"]' },
    content: {
      title: 'Затраченное время',
      description:
        'Общее время отметки. Стандартная формула времени для прикрепленной операции, где количество берется из выполненных отметок.'
    }
  }
];
