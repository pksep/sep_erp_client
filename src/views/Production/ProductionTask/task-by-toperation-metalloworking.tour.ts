import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания по операции металлообработки
 * @type Страница
 */
export const taskByTOperationMetalloworkingTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания по операции',
      description:
        'На странице отображается список производственных заданий по выбранной операции металлообработки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-Operation"]' },
    content: {
      title: 'Операция',
      description: 'Название выбранной операции металлообработки.'
    }
  },
  // Workload Accordion
  {
    attachTo: {
      element: '[data-tour-id="TaskByTOperation-Accordion-Workload"]'
    },
    content: {
      title: 'Загрузка оборудования',
      description: 'Таблица с информацией по загрузке оборудования по дням.'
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
        'Наименование оборудования. При клике открывается список задач для выбранного оборудования в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Debt"]' },
    content: {
      title: 'Задолженность',
      description:
        'Отображает наличие сущностей у которых начало работ по операции позже текущего дня.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-0"]'
    },
    content: {
      title: 'Сегодняшняя дата',
      description:
        'Столбец с сегодняшней датой. Отображают загрузку в формате: норма времени / дельта. Зелёный — дельта положительная и производство укладывается в срок, красный — просрочено.'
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
    attachTo: { element: '[data-tour-id="TaskByTOperation-DateRange"]' },
    content: {
      title: 'Фильтр по дате начала работ',
      description:
        'Выбор диапазона дат для фильтрации заданий по дате начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByTOperationMetalloworking-ReadyDateRange"]'
    },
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
      description: 'Настройка видимости и позиций колонок таблицы.'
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
      description: 'Плановая дата выполнения ПЗ'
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
      description: 'Тип сущности: Д (деталь).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Image"]' },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. При клике открывается модальное окно Краткая информация о детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Material"]' },
    content: {
      title: 'Заготовка',
      description: 'Материал заготовки для детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-WorkpieceParameters"]'
    },
    content: {
      title: 'Параметры заготовки',
      description: 'Размерные параметры заготовки, используемой для детали.'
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
        '<a href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">Очередность</a> выполнения на ПЗ по Оборудованию. Для автоматического расчёта календарь и пункт меню позволяют задать или сбросить ручное начало. При изменении ручного начала строки из группы «Остальные» календарь подставляет расчётную дату изготовления предыдущей строки в текущем порядке таблицы. Если строки выше или её даты нет, используется текущее начало выбранной строки. У разделённой операции время каждой доли задаётся независимо.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности',
      description:
        '<a href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time-by-operation" target="_blank" class="link">Дата</a>, к которой сущность по операции должна быть готова.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]' },
    content: {
      title: 'Дата планируемой готовности',
      description:
        'Рассчетная дата выполнения на операцию, рассчитывается по формуле: Начало работ по операции + (подготовительное время + (основное время + вспомогательное) * Кол-во заказанное по ПЗ).'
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
        'Разница между Дата планируемой готовности на операцию и Дата требуемой готовности на операцию. Показывает загруженность на операцию'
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
      description: 'Заказаное количество по текущему ПЗ'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Remaining"]' },
    content: {
      title: 'Осталось сделать',
      description: 'Оставшееся по текущей операции кол-во отметок'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]' },
    content: {
      title: 'Время на изготовление',
      description:
        'Время выполнения. Стандартная формула времени для всех операций ТП детали (подготовительное время + (основное время + вспомогательное) * Кол-во заказанное по ПЗ ).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
    content: {
      title: 'Предыдущая операция',
      description:
        '<a href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#легенда-ячеики-операции" target="_blank" class="link">Информация</a> о предыдущей операции технологического процесса. При клике на название операции открывается модальное окно ПЗ по операциям'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
    },
    content: {
      title: 'Текущая операция',
      description:
        '<a href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#легенда-ячеики-операции" target="_blank" class="link">Информация</a> о текущей операции технологического процесса. При клике на название операции открывается модальное окно ПЗ по операциям'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
    content: {
      title: 'Следующая операция',
      description:
        '<a href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#легенда-ячеики-операции" target="_blank" class="link">Информация</a> о следующей операции технологического процесса. При клике на название операции открывается модальное окно ПЗ по операциям'
    }
  },

  // Button
  {
    attachTo: { element: '[data-tour-id="TaskByTOperation-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByTOperationMetalloworking-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];

export const taskByTOperationMetalloworkingColumnTourSelectors: Partial<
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
  [tablesEnumConfig.material]: '[data-tour-id="ExecutiveTable-Th-Material"]',
  [tablesEnumConfig.workpieceParameters]:
    '[data-tour-id="ExecutiveTable-Th-WorkpieceParameters"]',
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

export const taskByTOperationMetalloworkingFooterTourSelectors = [
  '[data-tour-id="TaskByTOperation-Print"]',
  '[data-tour-id="TaskByTOperationMetalloworking-ExcelExport"]'
];
