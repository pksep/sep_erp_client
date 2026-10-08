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
      description: 'Раздел для управления металлообработкой деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Assembly"]' },
    content: {
      title: 'Сборка',
      description: 'Раздел для управления сборкой СБ и изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Tasks"]' },
    content: {
      title: 'Производственные задания',
      description: 'Раздел для управления производственными заданиями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard"]' },
    content: {
      title: 'Онлайн табло',
      description: 'Страница отображает общее состояние производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-PT"]' },
    content: {
      title: 'Онлайн табло по ПЗ',
      description:
        'Страница отображает текущее состояние производственных заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-MO"]' },
    content: {
      title: 'Онлайн табло для МО по ПЗ',
      description:
        'Страница отображает текущее состояние деталей для металлообработки по ПЗ.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Workload"]' },
    content: {
      title: 'Загрузка оборудования',
      description:
        'Сводка загрузки по ближайшим дням. Здесь смотрят распределение работ по оборудованиям, исполнителям и операциям.'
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
    attachTo: { element: '[data-tour-id="Workload-Subdivision"]' },
    content: {
      title: 'Фильтр подразделение',
      description: 'Фильтр подразделение.'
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
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Operation"]' },
    content: {
      title: 'Операция',
      description: 'Операция, которая формирует загрузку ресурса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Debt"]' },
    content: {
      title: 'Задолженность',
      description:
        'Отображает наличие сущностей у которых начало работ по операции позже текущего дня.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-0"]' },
    content: {
      title: 'Сегодня',
      description:
        'Слева сохранены прежние время и дельта сроков. В блоке справа — загрузка по позициям ПЗ с началом операции сегодня в формате часы:минуты ч, например 3:59 ч; без работ — 0:00 ч. Ровно 8 часов отмечены зелёным, меньше или больше — красным.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Date-1"]' },
    content: {
      title: 'Следующие дни',
      description:
        'Слева сохранены прежние время и дельта сроков. В блоке справа — загрузка по позициям ПЗ с началом операции в дату столбца в формате часы:минуты ч, например 0:10 ч. Ровно 8 часов отмечены зелёным, меньше или больше — красным.'
    }
  },
  // Users Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Users"]' },
    content: {
      title: 'Исполнители',
      description:
        'Сводка по исполнителям. Здесь смотрят общую и текущую занятость исполнителей по ПЗ и ЗС.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Switch"]' },
    content: {
      title: 'Фильтр подразделения',
      description: 'Переключает сводку по выбранному подразделению.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Actions"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: Онлайн табло по ПЗ, ПЗ по исполнителю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Tabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер исполнителя.'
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
      title: 'Занятость: Кол-во позиций ЗС/ПЗ',
      description:
        'Количество уникальных позиций ПЗ и ЗС, в которых исполнитель назначен на выполнение операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountEntity"]' },
    content: {
      title: 'Занятость: Кол-во сущностей ЗС/ПЗ',
      description:
        'Суммарное количество изделий и других единиц продукции во всех ПЗ и ЗС, где участвует исполнитель.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimeStorage"]' },
    content: {
      title: 'Занятость: Время, ч/мин ЗС',
      description:
        'Сумма времени, необходимого для закрытия потребностей склада: время операции, умноженное на остаток отметок до закрытия ЗС.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimePT"]' },
    content: {
      title: 'Занятость: Время, ч/мин ПЗ',
      description:
        'Сумма времени, необходимого для закрытия текущих операций во всех ПЗ: время операции, умноженное на остаток отметок до закрытия ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountPos"]' },
    content: {
      title: 'Текущая занятость: Кол-во позиций ЗС/ПЗ',
      description:
        'Количество уникальных заказов, по которым текущая операция уже доступна для работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountEntity"]' },
    content: {
      title: 'Текущая занятость: Кол-во сущностей ЗС/ПЗ',
      description:
        'Количество единиц продукции, которые уже прошли предыдущий этап обработки и ждут обработки текущим исполнителем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimeStorage"]' },
    content: {
      title: 'Текущая занятость: Время, ч/мин ЗС',
      description:
        'Время, необходимое для закрытия доступных складских сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimePT"]' },
    content: {
      title: 'Текущая занятость: Время, ч/мин ПЗ',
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
  {
    attachTo: { element: '[data-tour-id="UserTask-Print"]' },
    content: {
      title: 'Печать',
      description: 'Печать текущей таблицы исполнителей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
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
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateCreate"]' },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип производственного задания: МО или СБ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Time"]' },
    content: {
      title: 'Время выполнения',
      description: 'Расчетное время выполнения задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Percent"]' },
    content: {
      title: '% выполнения',
      description: 'Процент выполнения задачи по отметкам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-DateExec"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EntityTaskTable-Th-Desc"]' },
    content: {
      title: 'Описание',
      description: 'Описание или комментарий к производственному заданию.'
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
    attachTo: {
      element: '[data-tour-id="EquipmentTask-OperationTypeFilter"]'
    },
    content: {
      title: 'Тип операции',
      description: 'Фильтр по виду операции. '
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Actions"]' },
    content: {
      title: 'Меню действия',
      description:
        'При клике по троеточию доступно открытие модальных окон: ПЗ по оборудованию'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Название станка или другого производственного ресурса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountPos"]'
    },
    content: {
      title: 'Занятость: Кол-во позиций',
      description: 'Количество позиций в работе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountEntity"]'
    },
    content: {
      title: 'Занятость: Кол-во сущностей',
      description: 'Количество сущностей в работе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Workload-Time"]' },
    content: {
      title: 'Занятость: Время, ч/мин',
      description:
        'Суммарное время, необходимое для выполнения всех операций, закрепленных за этим оборудованием.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountPos"]'
    },
    content: {
      title: 'Текущая: Кол-во позиций',
      description: 'Количество позиций, выполняемых в данный момент.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountEntity"]'
    },
    content: {
      title: 'Текущая: Кол-во сущностей',
      description: 'Количество сущностей, выполняемых в данный момент.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Current-Time"]' },
    content: {
      title: 'Текущая: Время, ч/мин',
      description:
        'Время, необходимое для выполнения операций, выполняемых в данный момент'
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
  {
    attachTo: { element: '[data-tour-id="EquipmentTask-Print"]' },
    content: {
      title: 'Печать',
      description: 'Печать текущей таблицы оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTask-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  },
  // Results Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Results"]' },
    content: {
      title: 'Результаты работ',
      description: 'Сводка выполненных работ за период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Calendar"]' },
    content: {
      title: 'Календарь',
      description: 'Период, за который показаны результаты работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Switch"]' },
    content: {
      title: 'Фильтр типа',
      description: 'Фильтр по подраздалению.'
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
      description: 'Табельный номер исполнителя.'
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
      description: 'Количество позиций, выполненных за период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountEntity"]' },
    content: {
      title: 'Кол-во сущностей',
      description: 'Количество сущностей, выполненных за период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Time"]' },
    content: {
      title: '	Затраченное время ч/мин',
      description:
        'Суммарное время, затраченное исполнителем за выбранный период.'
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
    attachTo: { element: '[data-tour-id="Results-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];
