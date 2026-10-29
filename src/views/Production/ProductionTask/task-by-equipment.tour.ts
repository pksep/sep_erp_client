import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';
import type { ITaskByEquipmentTableTourConfig } from './interfaces/task-by-equipment-tour';

/**
 * @title Производственные задания по оборудованию
 * @type Страница
 */
export const taskByEquipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-CalcType"]' },
    content: {
      title: 'Тип расчёта начала работ',
      description:
        'Фильтр меняет строки основной таблицы, итоги и экспорт Excel. «Автоматические» показывает automatic без ручной даты. «Остальные» объединяет расчёт по предыдущей и следующей операции и вручную заданное начало. «Все» показывает все сущности оборудования. Выбор сохраняется в адресе страницы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-CbedCalcType"]'
    },
    content: {
      title: 'Тип расчёта сборок и изделий',
      description:
        'Независимый фильтр типа расчёта для таблицы сборок и изделий, её итогов и экспорта Excel.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания по оборудованию',
      description:
        'Основная таблица объединяет все типы расчёта заданий выбранного оборудования. По умолчанию строки идут по началу работ, от ранних к поздним. Сборочные единицы и изделия показаны отдельно.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Label"]' },
    content: {
      title: 'Оборудование',
      description: 'Оборудование, для которого открыт список операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Operation"]' },
    content: {
      title: 'Операция',
      description:
        'Тот же список операций оборудования, что и в таблице загруженности: закреплённые операции и операции фактических заданий. Нажмите на название, чтобы открыть ПЗ по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Settings"]' },
    content: {
      title: 'Конфигурация таблиц',
      description:
        'Кнопка справа от календарей открывает общую настройку видимости и позиций колонок обеих таблиц.'
    }
  },
  // Workload Accordion
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Accordion-Workload"]'
    },
    content: {
      title: 'Загрузка оборудования',
      description:
        'Сводка загрузки по ближайшим дням. Здесь смотрят распределение работ по ресурсу и датам.'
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
      description: 'Название оборудование.'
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
      title: 'Сегодня',
      description: 'Загрузка ресурса на текущую дату.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-1"]'
    },
    content: {
      title: 'Следующие дни',
      description: 'Загрузка ресурса на следующую дату планирования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-Automatic-Date"]'
    },
    content: {
      title: 'Дата',
      description: 'Дата начала планирования для выбранного оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-Automatic-Range"]'
    },
    content: {
      title: 'Диапазон начала работ',
      description:
        'Общий фильтр всех типов расчёта по диапазону дат начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-Automatic-ReadyRange"]'
    },
    content: {
      title: 'Требуемая готовность текущей операции',
      description:
        'Независимый фильтр по дате, к которой текущая операция должна быть готова. При заполнении обоих календарей отображается пересечение условий; клик по дню загрузки задаёт этот диапазон.'
    }
  },
  ...createExecutiveTableTourSteps('TaskByEquipment-AutomaticTable'),
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Automatic-Print"]' },
    content: {
      title: 'Печать производственных заданий',
      description:
        'Откройте выбор столбцов справа от этого блока, отметьте нужные и нажмите «Печать». Выбор независим от других таблиц.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-automatic-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-Cbed-Date"]'
    },
    content: {
      title: 'Дата сборок и изделий',
      description:
        'Дата начала планирования для таблицы сборочных единиц и изделий.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-Cbed-Range"]'
    },
    content: {
      title: 'Диапазон сборок и изделий',
      description:
        'Фильтр сборочных единиц и изделий по выбранному диапазону дат начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-Cbed-ReadyRange"]'
    },
    content: {
      title: 'Требуемая готовность текущей операции',
      description:
        'Независимый фильтр по дате, к которой текущая операция должна быть готова. При заполнении обоих календарей отображается пересечение условий; клик по дню загрузки задаёт этот диапазон.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Filter-Cbed-Settings"]'
    },
    content: {
      title: 'Конфигурация таблиц',
      description:
        'Настройки столбцов также доступны рядом с фильтрами сборочных единиц и изделий. Обе кнопки открывают одну панель с общими настройками.'
    }
  },
  ...createExecutiveTableTourSteps('TaskByEquipment-CbedTable'),
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Cbed-Print"]' },
    content: {
      title: 'Печать сборок и изделий',
      description:
        'Откройте выбор столбцов справа от этого блока, отметьте нужные и нажмите «Печать». Выбор независим от других таблиц.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-cbed-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте выбор столбцов справа, отметьте нужные и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  }
];

export const taskByEquipmentTableTourConfigs: ITaskByEquipmentTableTourConfig[] =
  [
    {
      calendarSelectors: [
        '[data-tour-id="TaskByEquipment-Filter-Automatic-Date"]',
        '[data-tour-id="TaskByEquipment-Filter-Automatic-Range"]',
        '[data-tour-id="TaskByEquipment-Filter-Automatic-ReadyRange"]',
        '[data-tour-id="TaskByEquipment-Filter-Settings"]'
      ],
      printSelector: '[data-tour-id="TaskByEquipment-Automatic-Print"]',
      exportSelector: '[data-tour-id="TaskByEquipment-automatic-ExcelExport"]',
      tourIdPrefix: 'TaskByEquipment-AutomaticTable'
    },
    {
      calendarSelectors: [
        '[data-tour-id="TaskByEquipment-Filter-Cbed-Date"]',
        '[data-tour-id="TaskByEquipment-Filter-Cbed-Range"]',
        '[data-tour-id="TaskByEquipment-Filter-Cbed-ReadyRange"]',
        '[data-tour-id="TaskByEquipment-Filter-Cbed-Settings"]'
      ],
      printSelector: '[data-tour-id="TaskByEquipment-Cbed-Print"]',
      exportSelector: '[data-tour-id="TaskByEquipment-cbed-ExcelExport"]',
      tourIdPrefix: 'TaskByEquipment-CbedTable'
    }
  ];

export const taskByEquipmentTableServiceTourSelectors = {
  drag: '[data-tour-id="ExecutiveTable-Th-Drag"]',
  popup: '[data-tour-id="ExecutiveTable-Th-Popup"]',
  search: '[data-tour-id="ExecutiveTable-Search"]'
} as const;

const taskByEquipmentBaseColumnTourSelectors: Partial<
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

export const taskByEquipmentColumnTourSelectors =
  createTaskByEquipmentColumnTourSelectors();

/**
 * Создает полный порядок шагов тура для табличных секций.
 * @param orderedColumns - Текущий порядок видимых колонок таблиц.
 * @returns Селекторы в порядке: календарь, поиск, заголовки, печать, экспорт.
 */
export const createTaskByEquipmentOrderedTourSelectors = (
  orderedColumns: tablesEnumConfig[]
): string[] => {
  // Итоговый массив передается в createOrderedTour как полный порядок таблиц.
  const orderedSelectors: string[] = [];

  taskByEquipmentTableTourConfigs.forEach(config => {
    // Сначала добавляем календарные фильтры конкретной секции.
    orderedSelectors.push(...config.calendarSelectors);

    // Затем идет поиск и служебные заголовки таблицы.
    orderedSelectors.push(
      createPrefixedTourSelector(
        taskByEquipmentTableServiceTourSelectors.search,
        config.tourIdPrefix
      ),
      createPrefixedTourSelector(
        taskByEquipmentTableServiceTourSelectors.drag,
        config.tourIdPrefix
      ),
      createPrefixedTourSelector(
        taskByEquipmentTableServiceTourSelectors.popup,
        config.tourIdPrefix
      )
    );

    orderedColumns.forEach(column => {
      // Для скрытой или неподдержанной колонки шаг не добавляется.
      const selector = getTaskByEquipmentColumnTourSelector(
        column,
        config.tourIdPrefix
      );

      // Отсутствующий селектор означает, что колонка не описана в туре.
      if (!selector) return;

      // Колонки идут в пользовательском порядке таблицы.
      orderedSelectors.push(selector);
    });

    // Печать и экспорт завершают блок текущей таблицы в экранном порядке.
    orderedSelectors.push(config.printSelector, config.exportSelector);
  });

  return orderedSelectors;
};

/**
 * Возвращает базовые шаги поиска и заголовков ExecutiveEquipment.
 * @returns Шаги таблицы с базовыми селекторами ExecutiveTable.
 */
function getBaseExecutiveTableTourSteps(): TourStep[] {
  // Базовые селекторы ниже префиксуются для каждого экземпляра таблицы.
  return [
    {
      attachTo: { element: '[data-tour-id="ExecutiveTable-Search"]' },
      content: {
        title: 'Поиск',
        description: 'Поиск по обозначению и наименованию сущности.'
      }
    },
    {
      attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Drag"]' },
      content: {
        title: 'Перетаскивание',
        description:
          'Изменение порядка операций в очереди оборудования. Измененный порядок не сохраняется между сессиями.'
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
          'Название оборудования. При наведении на плюсик в правом верхнем углу ячейки появляется подсказка «Разделить операцию». Нажатие открывает разделение операции между оборудованием.'
      }
    },
    {
      attachTo: {
        element: '[data-tour-id="ExecutiveTable-Th-ResponsibleUser"]'
      },
      content: {
        title: 'Исполнитель',
        description:
          'Сотрудник текущей операции или её доли. Выберите сотрудника из списка; связанные с типом операции отмечены зелёным кружком. Нажатие на имя открывает карточку сотрудника при наличии права просмотра. Кнопка «+» открывает «Разделить операцию» для текущей строки.'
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
        description: 'Описание или комментарий к производственному заданию.'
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
          'Начало работ по операции текущего оборудования. Для автоматического расчёта календарь позволяет задать или сбросить ручное начало. При изменении ручного начала строки из группы «Остальные» календарь подставляет расчётную дату изготовления предыдущей строки в текущем порядке таблицы. Если строки выше или её даты нет, используется текущее начало выбранной строки. У разделённой операции время каждой доли задаётся независимо. Строки с неавтоматическим типом расчёта или вручную заданным началом выделены голубым фоном. Иконка руки показывает тип неавтоматического расчёта или подсказку «Начало работ задано вручную»; календарь редактирования ручной даты остаётся доступен. Вручную заданное начало входит только в группу «Остальные».'
      }
    },
    {
      attachTo: { element: '[data-tour-id="ExecutiveTable-Th-RequiredTime"]' },
      content: {
        title: 'Дата требуемой готовности',
        description:
          'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию самой последней операции.'
      }
    },
    {
      attachTo: {
        element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]'
      },
      content: {
        title: 'Дата планируемой готовности',
        description:
          'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля даты плановой готовности на операцию.'
      }
    },
    {
      attachTo: {
        element: '[data-tour-id="ExecutiveTable-Th-WorkStartReadinessDelay"]'
      },
      content: {
        title: 'Просрочка готовности начала работ, ч',
        description:
          'Для первой операции сборки: начало работ минус самая поздняя расчётная дата изготовления ребёнка, дефицитного именно для этой комплектации. Для первой операции металлообработки: начало работ минус самая поздняя планируемая дата незакрытой поставки материала заготовки или материала из спецификации детали. Для второй и последующих операций: начало работ предыдущей операции минус расчётная дата изготовления на текущую операцию.'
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
          'Разница между Дата планируемой готовности на операцию и Дата требуемой готовности на операцию. Показывает загруженность на операцию.'
      }
    },
    {
      attachTo: {
        element: '[data-tour-id="ExecutiveTable-Th-CalculateAssembleTime"]'
      },
      content: {
        title: 'Расчетное время',
        description: 'Расчетное время выполнения задачи.'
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
        title: 'Кол-во по ПЗ',
        description: 'Заказанное по текущему ПЗ количество.'
      }
    },
    {
      attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Remaining"]' },
      content: {
        title: 'Осталось сделать',
        description: 'Оставшееся количество отметок по текущей операции.'
      }
    },
    {
      attachTo: { element: '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]' },
      content: {
        title: 'Время на изготовление',
        description:
          'Время производства одной операции в формате ч/мин, умноженное на оставшееся количество отметок по операции.'
      }
    },
    {
      attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
      content: {
        title: 'Предыдущая операция',
        description: 'Предыдущая операция маршрута.'
      }
    },
    {
      attachTo: {
        element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
      },
      content: {
        title: 'Текущая операция',
        description: 'Текущая операция маршрута.'
      }
    },
    {
      attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
      content: {
        title: 'Следующая операция',
        description: 'Следующая операция маршрута.'
      }
    }
  ];
}

/**
 * Создает шаги таблицы с префиксом конкретного экземпляра.
 * @param tourIdPrefix - Префикс data-tour-id нужной таблицы.
 * @returns Шаги поиска и заголовков для конкретной таблицы.
 */
function createExecutiveTableTourSteps(tourIdPrefix: string): TourStep[] {
  // Каждый шаг копируется, чтобы не мутировать базовое описание.
  return getBaseExecutiveTableTourSteps().map(step => ({
    ...step,
    attachTo: {
      // В селекторе заменяется только префикс ExecutiveTable.
      element: createPrefixedTourSelector(step.attachTo.element, tourIdPrefix)
    }
  }));
}

/**
 * Создает селектор data-tour-id для переданного значения.
 * @param tourId - Значение data-tour-id.
 * @returns CSS-селектор для поиска шага тура.
 */
function createTourSelector(tourId: string): string {
  // Все туры страницы должны использовать только data-tour-id.
  return `[data-tour-id="${tourId}"]`;
}

/**
 * Заменяет базовый префикс ExecutiveTable в селекторе тура.
 * @param selector - Базовый CSS-селектор шага тура.
 * @param tourIdPrefix - Новый префикс таблицы.
 * @returns Селектор для конкретного экземпляра таблицы.
 */
function createPrefixedTourSelector(
  selector: string,
  tourIdPrefix: string
): string {
  // Извлекаем значение data-tour-id из базового селектора.
  const tourId = selector.match(/data-tour-id="([^"]+)"/)?.[1];

  // Если формат селектора изменится, возвращаем исходное значение без падения.
  if (!tourId) return selector;

  // Меняем только ведущий ExecutiveTable, сохраняя название колонки.
  return createTourSelector(tourId.replace(/^ExecutiveTable/, tourIdPrefix));
}

/**
 * Возвращает селектор колонки для конкретной таблицы.
 * @param column - Колонка таблицы.
 * @param tourIdPrefix - Префикс data-tour-id нужной таблицы.
 * @returns Селектор колонки или undefined.
 */
function getTaskByEquipmentColumnTourSelector(
  column: tablesEnumConfig,
  tourIdPrefix: string
): string | undefined {
  // Базовая карта хранит селекторы без привязки к конкретному экземпляру.
  const selector = taskByEquipmentBaseColumnTourSelectors[column];

  // Неописанные колонки пропускаются при сборке порядка тура.
  if (!selector) return undefined;

  // Конкретный экземпляр таблицы определяется через tourIdPrefix.
  return createPrefixedTourSelector(selector, tourIdPrefix);
}

/**
 * Создает карту селекторов колонок для всех табличных секций.
 * @returns Карта колонок, где каждая колонка содержит селекторы всех таблиц.
 */
function createTaskByEquipmentColumnTourSelectors(): Partial<
  Record<tablesEnumConfig, string[]>
> {
  // Результат нужен createOrderedTour, чтобы исключить все колонки из базовой части.
  const result: Partial<Record<tablesEnumConfig, string[]>> = {};

  Object.entries(taskByEquipmentBaseColumnTourSelectors).forEach(
    ([column, selector]) => {
      // Для каждой базовой колонки создаем selector в каждой таблице страницы.
      result[column as tablesEnumConfig] = taskByEquipmentTableTourConfigs.map(
        config => createPrefixedTourSelector(selector, config.tourIdPrefix)
      );
    }
  );

  return result;
}
