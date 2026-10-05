import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания для исполнителя
 * @type Страница
 */
export const taskByUserTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="TaskByUser-PrintButton"]' },
    content: {
      title: 'Печать',
      description: 'Кнопка для печати списка задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-operations-ExcelExport"]' },
    content: {
      title: 'Экспорт остальных типов расчёта',
      description:
        'Откройте выбор столбцов справа от этой таблицы. Excel сохранит её фильтры и порядок колонок; файл появится в загрузках.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания для исполнителя',
      description:
        'Страница отображает список производственных заданий, назначенных на выбранного исполнителя.'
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
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Settings"]' },
    content: {
      title: 'Конфигурация столбцов',
      description: 'Настройка видимости и позиций колонок таблицы.'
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
        'При клике по троеточию доступно открытие модальных окон Список заказов, ПЗ по родителям.'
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
      title: 'Исполнитель',
      description:
        'ФИО исполнителя, который назначен на выполнение операции. Можно изменить на другого исполнителя, который доступен для выполнения данной операции. Плюсик в правом верхнем углу ячейки открывает «Выбранные позиции» для разделения ПЗ.'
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
      description: 'Тип сущности: ИЗД (изделие), СБ (сборка).'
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
      description:
        'Наименование сущности. При клике открывается модальное окно Краткая информация о сборочной единице или изделии(в зависимости от типа сущности).'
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
        '<a href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">Очередность</a> выполнения на ПЗ по Оборудованию.'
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
        'Начало работ - Расчётная дата изготовления предыдущей операции'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-StartTimeDelay"]'
    },
    content: {
      title: 'Просрочка начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно планового начала работ.'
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
  }
];

export const taskByUserColumnTourSelectors: Partial<
  Record<tablesEnumConfig, string | string[]>
> = {
  [tablesEnumConfig.number]: '[data-tour-id="ExecutiveTable-Th-Number"]',
  [tablesEnumConfig.productionTaskId]:
    '[data-tour-id="ExecutiveTable-Th-NumberPT"]',
  [tablesEnumConfig.responsibleUserName]:
    '[data-tour-id="ExecutiveTable-Th-Equipment"]',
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
  [tablesEnumConfig.startTimeDelay]:
    '[data-tour-id="ExecutiveTable-Th-StartTimeDelay"]',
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
    '[data-tour-id="ExecutiveTable-Th-NextOperation"]',
  [tablesEnumConfig.totalTimePerItem]: [
    '[data-tour-id="ExecutiveTable-Th-MarkOfCompletion"]',
    '[data-tour-id="ExecutiveTable-Th-DateExecuteMark"]'
  ],
  [tablesEnumConfig.totalTime]:
    '[data-tour-id="ExecutiveTable-Th-TimeExecuteMark"]',
  [tablesEnumConfig.totalRemainingTime]:
    '[data-tour-id="ExecutiveTable-Th-CountComplitedMark"]'
};

export const taskByUserFooterTourSelectors = [
  '[data-tour-id="TaskByUser-PrintButton"]',
  '[data-tour-id="TaskByUser-operations-ExcelExport"]',
  '[data-tour-id="TaskByUser-automatic-ExcelExport"]',
  '[data-tour-id="TaskByUser-Filter-Date"]',
  '[data-tour-id="TaskByUser-Filter-Range"]'
];
