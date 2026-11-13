import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания по исполнителю
 * @type Страница
 */
export const taskByUserTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="TaskByUser-ResetQueue"]' },
    content: {
      title: 'Сброс ручных дат и порядка',
      description:
        'Убирает все ручные даты и установленный порядок автоматических работ текущего исполнителя. Даты расчёта по предыдущей и следующей операции сохраняются. Начальная дата планирования остаётся прежней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutorBoardTaskRows-StartTime"]' },
    content: {
      title: 'Начало работ по задаче',
      description:
        'Календарь рядом с началом работ задачи меняет её поле «Дата начала работ». Выберите дату и время и сохраните: строка, порядок по началу работ и загрузка исполнителя обновятся. Изменение доступно по тем же правам, что в карточке задачи; начало не может быть позже срока готовности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-CalcType"]' },
    content: {
      title: 'Тип расчёта начала работ',
      description:
        'Фильтр применяется к строкам, итогам и экспорту Excel. «Автоматические» — automatic без ручной даты; «Остальные» — расчёт по предыдущей или следующей операции и ручное начало. «Задачи» показывает только задачи с досок; экспорт ПЗ в Excel для этого выбора недоступен. При выборе «Все» отображаются ПЗ и задачи досок. Выбор сохраняется в адресе страницы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-PrintButton"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания по исполнителю',
      description:
        'Страница объединяет все типы расчёта заданий выбранного исполнителя. По умолчанию ПЗ и активные задачи досок показаны вместе по возрастанию начала работ: «Начало работ по операции» для ПЗ и «Дата начала работ» для задач. Строки без даты идут в конце. Задачи из колонок «Завершено / На проверку» и «Архив», а также архивированные задачи скрыты. Норма времени задач входит в итог времени и загрузку исполнителя; производственные количества и экспорт Excel содержат только ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Label"]' },
    content: {
      title: 'Исполнитель',
      description:
        'ФИО выбранного исполнителя, для которого отображаются задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Operation"]' },
    content: {
      title: 'Операция',
      description:
        'Тот же список операций исполнителя, что и в таблице загруженности: закреплённые операции и операции фактических заданий. Нажмите на название, чтобы открыть ПЗ по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Settings"]' },
    content: {
      title: 'Конфигурация столбцов',
      description:
        'Кнопка справа от календарей открывает настройку видимости и позиций колонок таблицы.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Accordion-Workload"]' },
    content: {
      title: 'Загрузка оборудования',
      description: 'Таблица с информацией по загрузке исполнителя по дням.'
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
        'ФИО исполнителя. При клике открывается список задач для выбранного исполнителя в новой вкладке.'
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
      description:
        'В меню по троеточию доступны список заказов, ПЗ по родителям и разделение ПЗ. После сохранения разделения данные страницы обновляются.'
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
      description: 'Тип сущности: ИЗД (изделие), СБ (сборка), З (задача доски).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Image"]' },
    content: {
      title: 'Изображение',
      description:
        'Превью сущности. У задачи доски — изображение прикреплённой детали, сборки или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Designation"]' },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение сущности. У задачи доски — обозначение прикреплённой детали, сборки или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности открывает краткую информацию. Задачи учитываются независимо от вашего участия в проекте. Наименование задачи открывает её поверх текущей страницы: при доступе к проекту действует обычная карточка и права её полей, без доступа открывается такая же карточка со всеми полями только для просмотра. После сохранения и переноса задачи список и её норма времени обновляются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Time"]' },
    content: {
      title: 'Время изг. дефицитных Д/СБ',
      description:
        'Время изготовления дефицитных Деталей и Сборок по спецификации в часах и минутах. Стандартная формула времени для всех операций ТП сущности (подготовительное время + (основное время + вспомогательное) * Кол-во отметок ).'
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
        '<a href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">Очередность</a> выполнения операции. Для автоматического расчёта календарь открывает выбор места в очереди или ручного начала для текущего исполнителя. В режиме «Автоматический» выберите начало очереди или окончание другой автоматической работы: порядок сохранится при пересчёте дат. После ручного перемещения начало работ выделено жёлтой рамкой, а иконка руки показывает «Положение в очереди задано вручную». Связь с очередью и автоматический расчёт сохраняются. Сброс очереди снимает эту отметку. В режиме «Остальные» задайте свою дату и прибавку часов или минут: работа не сдвигает автоматическую очередь. Перенос строки меняет только очередь текущего исполнителя. У разделённой операции время каждой доли задаётся независимо. Строки с неавтоматическим типом расчёта или вручную заданным началом выделены голубым фоном. Иконка руки показывает тип неавтоматического расчёта или подсказку «Начало работ задано вручную»; календарь редактирования ручной даты остаётся доступен. Вручную заданное начало входит только в группу «Остальные».'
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
        ' Разница между Дата планируемой готовности на операцию и Дата требуемой готовности на операцию. Показывает загруженность на операцию'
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
        'Время выполнения. Стандартная формула времени для всех операций ТП сущности (подготовительное время + (основное время + вспомогательное) * Кол-во заказанное по ПЗ )'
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

  {
    attachTo: {
      element: '[data-tour-id="TaskByUser-automatic-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Date"]' },
    content: {
      title: 'Дата и время начала работ',
      description:
        'Здесь можно установить дату и время начала работ по исполнителю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Range"]' },
    content: {
      title: 'Фильтр по дате начала работ',
      description:
        'Выбор диапазона дат для фильтрации заданий по дате начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByUser-Filter-Automatic-ReadyRange"]'
    },
    content: {
      title: 'Требуемая готовность текущей операции',
      description:
        'Независимый фильтр по дате, к которой текущая операция должна быть готова. При заполнении обоих календарей отображается пересечение условий; клик по дню загрузки задаёт этот диапазон.'
    }
  }
];

export const taskByUserColumnTourSelectors: Partial<
  Record<tablesEnumConfig, string | string[]>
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
  [tablesEnumConfig.deficitChildCreateTime]:
    '[data-tour-id="ExecutiveTable-Th-Time"]',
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

export const taskByUserFooterTourSelectors = [
  '[data-tour-id="TaskByUser-PrintButton"]',
  '[data-tour-id="TaskByUser-operations-ExcelExport"]',
  '[data-tour-id="TaskByUser-automatic-ExcelExport"]',
  '[data-tour-id="TaskByUser-Filter-Date"]',
  '[data-tour-id="TaskByUser-Filter-Range"]'
];
