import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания по операции
 * @type Страница
 */
export const taskByTOperationTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания по операции',
      description:
        'Страница отображает все производственные задания по выбранной операции: детали, сборки и изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-Operation"]' },
    content: {
      title: 'Операция',
      description: 'Название выбранной операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByTOperation-Accordion-Workload"]'
    },
    content: {
      title: 'Загрузка оборудования',
      description:
        'Загрузка назначенных на операцию ресурсов по дням. Переключатель позволяет посмотреть исполнителей или оборудование.'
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
      description: 'Оборудование, по которому отображается загрузка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Debt"]' },
    content: {
      title: 'Задолженность',
      description:
        'Отображает наличие сущностей, у которых начало работ по операции позже текущего дня.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Date-0"]' },
    content: {
      title: 'Сегодняшняя дата',
      description: 'Загрузка оборудования на текущую дату.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Date-1"]' },
    content: {
      title: 'Дата',
      description: 'Загрузка оборудования по следующим дням.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-DateRange"]' },
    content: {
      title: 'Фильтр по дате начала работ',
      description:
        'Выбор диапазона дат для фильтрации заданий по дате начала работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-ReadyDateRange"]' },
    content: {
      title: 'Требуемая готовность текущей операции',
      description:
        'Независимый фильтр по дате, к которой текущая операция должна быть готова. При заполнении обоих календарей отображается пересечение условий; клик по дню загрузки задаёт этот диапазон.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-EquipmentFilter"]' },
    content: {
      title: 'Фильтр по оборудованию',
      description:
        'Фильтр по оборудованию для отображения задач только для выбранного оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-Settings"]' },
    content: {
      title: 'Конфигурация столбцов',
      description:
        'Настройка отображения столбцов в таблице. Здесь можно выбрать, какие столбцы отображать, а какие скрывать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поле для поиска по обозначению и наименованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Popup"]' },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны список заказов, ПЗ по родителям и разделение ПЗ. После сохранения разделения таблица и загрузка ресурсов обновляются.'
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
        'Оборудование текущей операции или её доли. Можно выбрать другой станок из справочника операции; название открывает страницу производственных заданий оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-ResponsibleUser"]' },
    content: {
      title: 'Исполнитель',
      description:
        'Сотрудник текущей операции или её доли. Выбор исполнителя не меняет оборудование. Название открывает страницу производственных заданий исполнителя с учётом прав просмотра; плюс открывает разделение операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateExecute"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Плановая дата выполнения ПЗ.'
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
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-EntityCalculatedCreateTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым сущность должна быть готова для выполнения производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-StartTime"]' },
    content: {
      title: 'Начало работ',
      description:
        'Дата начала работ по операции. Для автоматического расчёта календарь и пункт меню позволяют задать или сбросить ручное начало. При изменении ручного начала строки из группы «Остальные» календарь подставляет расчётную дату изготовления предыдущей строки в текущем порядке таблицы. Если строки выше или её даты нет, используется текущее начало выбранной строки. У разделённой операции время каждой доли задаётся независимо.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности',
      description: 'Дата, к которой сущность по операции должна быть готова.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]' },
    content: {
      title: 'Дата планируемой готовности',
      description: 'Расчетная дата выполнения операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-WorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, ч',
      description:
        'Для первой операции сборки: начало работ минус самая поздняя расчётная дата изготовления ребёнка, дефицитного именно для этой комплектации. Для первой операции металлообработки: начало работ минус самая поздняя планируемая дата незакрытой поставки материала заготовки или материала из спецификации детали. Для второй и последующих операций: начало работ текущей операции минус расчётная дата изготовления на предыдущую операцию. Положительное значение — запас времени; отрицательное — предыдущая операция опаздывает.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчетного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DeltaTime"]' },
    content: {
      title: 'Дельта по времени',
      description:
        'Разница между планируемой и требуемой датой готовности по операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CalculateAssembleTime"]'
    },
    content: {
      title: 'Расчётное время',
      description: 'Расчётное время выполнения задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountByProductionTask"]'
    },
    content: {
      title: 'Кол-во заказанное по ПЗ',
      description: 'Заказанное количество по текущему ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Remaining"]' },
    content: {
      title: 'Осталось сделать',
      description: 'Оставшееся по текущей операции количество отметок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]' },
    content: {
      title: 'Время на изготовление',
      description: 'Время выполнения операции в формате ч/мин.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Operation"]' },
    content: {
      title: 'Операции',
      description: 'Количество операций в технологическом процессе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
    content: {
      title: 'Предыдущая операция',
      description: 'Предыдущая операция технологического процесса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
    },
    content: {
      title: 'Текущая операция',
      description: 'Текущая операция технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
    content: {
      title: 'Следующая операция',
      description: 'Следующая операция технологического процесса.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];

export const taskByTOperationColumnTourSelectors: Partial<
  Record<tablesEnumConfig, string>
> = {
  [tablesEnumConfig.number]: '[data-tour-id="ExecutiveTable-Th-Number"]',
  [tablesEnumConfig.productionTaskId]:
    '[data-tour-id="ExecutiveTable-Th-NumberPT"]',
  [tablesEnumConfig.responsibleEquipment]:
    '[data-tour-id="ExecutiveTable-Th-Equipment"]',
  [tablesEnumConfig.responsibleUserName]:
    '[data-tour-id="ExecutiveTable-Th-ResponsibleUser"]',
  [tablesEnumConfig.productionTaskDueDate]:
    '[data-tour-id="ExecutiveTable-Th-DateExecute"]',
  [tablesEnumConfig.description]:
    '[data-tour-id="ExecutiveTable-Th-Description"]',
  [tablesEnumConfig.createMarkLabel]: '[data-tour-id="ExecutiveTable-Th-Mark"]',
  [tablesEnumConfig.entityType]: '[data-tour-id="ExecutiveTable-Th-Type"]',
  [tablesEnumConfig.image]: '[data-tour-id="ExecutiveTable-Th-Image"]',
  [tablesEnumConfig.designation]:
    '[data-tour-id="ExecutiveTable-Th-Designation"]',
  [tablesEnumConfig.name]: '[data-tour-id="ExecutiveTable-Th-Name"]',
  [tablesEnumConfig.entityCalculatedCreateTimeColumn]:
    '[data-tour-id="ExecutiveTable-Th-EntityCalculatedCreateTime"]',
  [tablesEnumConfig.startTime]: '[data-tour-id="ExecutiveTable-Th-StartTime"]',
  [tablesEnumConfig.calculatedCreateTime]:
    '[data-tour-id="ExecutiveTable-Th-RequiredTime"]',
  [tablesEnumConfig.calculateNeedsTime]:
    '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]',
  [tablesEnumConfig.workStartReadinessDelay]:
    '[data-tour-id="ExecutiveTable-Th-WorkStartReadinessDelay"]',
  [tablesEnumConfig.calculatedStartTimeDelay]:
    '[data-tour-id="ExecutiveTable-Th-CalculatedStartTimeDelay"]',
  [tablesEnumConfig.deltaTime]: '[data-tour-id="ExecutiveTable-Th-DeltaTime"]',
  [tablesEnumConfig.calculateAssembleTime]:
    '[data-tour-id="ExecutiveTable-Th-CalculateAssembleTime"]',
  [tablesEnumConfig.productionDelay]:
    '[data-tour-id="ExecutiveTable-Th-ProductionDelay"]',
  [tablesEnumConfig.orderedByProduction]:
    '[data-tour-id="ExecutiveTable-Th-CountByProductionTask"]',
  [tablesEnumConfig.remainingByProductionTask]:
    '[data-tour-id="ExecutiveTable-Th-Remaining"]',
  [tablesEnumConfig.timeToProduction]:
    '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]',
  [tablesEnumConfig.prevOperation]:
    '[data-tour-id="ExecutiveTable-Th-PrevOperation"]',
  [tablesEnumConfig.currentOperation]:
    '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]',
  [tablesEnumConfig.nextOperation]:
    '[data-tour-id="ExecutiveTable-Th-NextOperation"]'
};

export const taskByTOperationFooterTourSelectors = [
  '[data-tour-id="TaskByTOperation-Print"]',
  '[data-tour-id="TaskByTOperation-ExcelExport"]'
];
