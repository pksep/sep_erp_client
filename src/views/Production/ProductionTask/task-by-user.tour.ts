import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания по исполнителю
 * @type Страница
 */
export const taskByUserTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания по исполнителю',
      description:
        'На странице отображается список производственных заданий и активных задач выбранного исполнителя. По умолчанию строки идут по началу работ, от ранних к поздним.'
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
        'Названия технологических операций, по которым отображаются производственные задания выбранного исполнителя. Нажмите на название, чтобы открыть ПЗ по операции.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Accordion-Workload"]' },
    content: {
      title: 'Загрузка исполнителя',
      description:
        'Загрузка выбранного исполнителя по дням за ближайшие 14 дней, начиная с сегодняшнего. Включает ПЗ и активные задачи досок, назначенные сотруднику.<br><br><a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#production-workload" target="_blank" class="link">Подробнее о загрузке</a>.'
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
        'Здесь указан исполнитель, для которого показана загрузка. Нажмите на фамилию, чтобы открыть страницу его производственных заданий в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-CreateTask"]' },
    content: {
      title: 'Создать задачу для исполнителя',
      description:
        'Нажмите плюс рядом с фамилией, чтобы создать задачу для этого сотрудника. Исполнитель подставляется в форму. Выберите проект, доску и колонку, заполните задачу и сохраните её. После сохранения загрузка обновится.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Debt"]' },
    content: {
      title: 'Задолженность',
      description:
        '«Есть» означает, что у исполнителя есть действующая работа с началом раньше сегодняшнего дня. Такая ячейка выделяется красным.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-0"]'
    },
    content: {
      title: 'Сегодня',
      description:
        'Красная иконка вверху ячейки означает, что в этот день нет цепочки последовательных работ. При наведении на неё появляется подсказка «Ёлочка отсутствует».<br><br>Значение «время / дельта» показывает расчётное время работ со сроком готовности сегодня и отклонение от требуемого срока в часах. Например, «06:30 / -01:00» означает 6 часов 30 минут работ и отставание на 1 час; положительная дельта означает запас времени.<br><br>Фон ячейки зелёный, если дельта неотрицательная и расчётное время больше нуля. Отрицательная дельта окрашивает фон в красный. Если оба значения равны нулю, подсветки нет.<br><br>Нажмите на верхнее значение, чтобы открыть в новой вкладке страницу ПЗ исполнителя с фильтром «Дата требуемой готовности на операцию» на сегодня.<br><br>Нижнее значение показывает загрузку по началу работ / продолжительность рабочего дня. Например, «6 ч/8 ч» — 6 часов работ с началом сегодня при 8-часовом рабочем дне. Загрузка учитывается целиком, даже если превышает рабочий день. Значение красное, если начало хотя бы одной работы назначено раньше готовности предыдущей операции или комплектующих; иначе зелёное. Нажатие на нижнее значение открывает ту же страницу с фильтром «Начало работ по операции» на сегодня.<br><br>Значок часов с плюсом рядом открывает «Установка рабочих часов». Настройка действует только на этот день для выбранного исполнителя; после сохранения очередь работ пересчитывается.<br><br><a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#production-workload-today" target="_blank" class="link">Подробнее о показателях</a>.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-1"]'
    },
    content: {
      title: 'Следующие дни',
      description:
        'Показатели и обозначения аналогичны столбцу «Сегодня». Таблица показывает загрузку за 14 дней, начиная с сегодняшнего. Прокрутите таблицу вправо, чтобы посмотреть следующие дни.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Date"]' },
    content: {
      title: 'Установка начала работ',
      description:
        'Задаёт дату и время начала автоматической очереди выбранного исполнителя. Сроки операций пересчитываются с учётом рабочего календаря. Красная линия отмечает сохранённое начало очереди. Перетащите точку слева от таблицы к нужной строке. Календарь примет дату и время начала этой работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Range"]' },
    content: {
      title: 'Начало работ по операции',
      description:
        'Фильтрует по дате начала работ по операции за выбранный период.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskByUser-Filter-Automatic-ReadyRange"]'
    },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description:
        'Фильтрует по дате требуемой готовности на операцию за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-CalcType"]' },
    content: {
      title: 'Тип расчёта',
      description:
        'Фильтрует по типу расчёта начала работ: «Автоматические» — автоматическая очередь без ручных дат; «Остальные» — другие способы расчёта и ручное начало; «Задачи» — только задачи с досок; «Все» — ПЗ и задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-ResetQueue"]' },
    content: {
      title: 'Сбросить порядок операций',
      description:
        'Сбрасывает ручные даты начала работ и порядок автоматических операций выбранного исполнителя. Дата начала работ сохраняется.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-FormQueue"]' },
    content: {
      title: 'Сформировать ёлочку',
      description:
        'Выстраивает работы от установленного начала, сохраняя их текущий порядок. Снимает ручные даты у работ этой очереди. Если операция не помещается между работами другой очереди, её начало переносится на следующее свободное время. Операции с началом по предыдущей или следующей операции сохраняют свой способ расчёта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByUser-Filter-Settings"]' },
    content: {
      title: 'Конфигурация таблицы',
      description: 'Открывает настройку видимости и позиций колонок таблицы.'
    }
  },
  // Search
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  // Executive Table Headers
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Drag"]' },
    content: {
      title: 'Смена приоритета',
      description:
        'Перетащите работу на новое место в очереди того же исполнителя или станка. После перестановки начало этой работы будет рассчитываться автоматически. При отмене режим сохраняется.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Popup"]' },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Список заказов», «ПЗ по родителям», «Разделить ПЗ» и «Изменить начало работ». Изменение начала работ доступно для сборочных операций с автоматическим расчётом начала работ. Если начало уже задано вручную, пункт называется «Изменить или сбросить начало работ».'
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
        'Название оборудования. При клике открывает страницу его производственных заданий.<br><br>Есть возможность выбора оборудования из списка.<br><br>Нажатие на «+» в правом верхнем углу ячейки открывает разделение операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-ResponsibleUser"]' },
    content: {
      title: 'Исполнитель',
      description:
        'Сотрудник, выполняющий текущую операцию или её часть. При клике открывает страницу его производственных заданий.<br><br>Есть возможность выбора сотрудника из списка. Связанные с типом операции сотрудники отмечены зелёным кружком.<br><br>Нажатие на «+» в правом верхнем углу ячейки открывает разделение операции.'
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
      description: 'Создание отметки о выполнении по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description:
        'Тип производственной сущности.<br>Д - деталь, СБ - сборочная единица, ИЗД - изделие, З - задача.'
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
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Time"]' },
    content: {
      title: 'Время изг. дефицитных Д/СБ',
      description:
        'Для сборки и изделия — суммарное время изготовления деталей и сборочных единиц, которых не хватает на складе для оставшегося количества по ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-EntityCalculatedCreateTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#entity-required-ready-time" target="_blank" class="link">Дата и время</a>, к которым сущность должна быть полностью изготовлена по ПЗ текущей строки. Это требуемый срок завершения последней операции этого ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-StartTime"]' },
    content: {
      title: 'Начало работ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" class="link">Дата и время</a> начала текущей операции. Нажмите значок календаря, чтобы изменить начало работ.'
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
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности на операцию',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time-by-operation" target="_blank" class="link">Дата и время</a>, к которым текущая операция должна быть завершена. Срок определяется потребностью следующей операции, родительского ПЗ или связанного заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]' },
    content: {
      title: 'Расчётная дата изготовления на операцию',
      description:
        'Дата и время окончания текущей операции.<br><br>Формула: Начало работ по операции + Время выполнения операции.<br><br>Расчёт учитывает рабочий календарь оборудования или исполнителя. Для разделённой операции берётся количество её части.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-WorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" class="link">Разница</a> между началом текущей операции и готовностью комплектующих, материалов или предыдущей операции, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчетного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DeltaTime"]' },
    content: {
      title: 'Дельта по времени',
      description:
        'Разница между расчётной датой изготовления на операцию и датой требуемой готовности на операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемой датой готовности и расчётной датой изготовления текущей операции, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Дата требуемой готовности на операцию − Расчётная дата изготовления на операцию.'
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
        'Время выполнения текущей операции для количества по ПЗ, в часах и минутах.<br><br>Формула: Подготовительное время + (Основное время + Вспомогательное время) × Количество по ПЗ.<br><br>Для разделённой операции берётся количество её части. При нулевом количестве время равно 0.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
    content: {
      title: 'Предыдущая операция',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#%D0%BB%D0%B5%D0%B3%D0%B5%D0%BD%D0%B4%D0%B0-%D1%8F%D1%87%D0%B5%D0%B8%D0%BA%D0%B8-%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D0%B8" target="_blank" class="link">Информация</a> о предыдущей операции технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-PrevOperationCell"]' },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «чч:мм», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
    },
    content: {
      title: 'Текущая операция',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#%D0%BB%D0%B5%D0%B3%D0%B5%D0%BD%D0%B4%D0%B0-%D1%8F%D1%87%D0%B5%D0%B8%D0%BA%D0%B8-%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D0%B8" target="_blank" class="link">Информация</a> о текущей операции технологического процесса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-CurrentOperationCell"]'
    },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «чч:мм», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
    content: {
      title: 'Следующая операция',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#%D0%BB%D0%B5%D0%B3%D0%B5%D0%BD%D0%B4%D0%B0-%D1%8F%D1%87%D0%B5%D0%B8%D0%BA%D0%B8-%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D0%B8" target="_blank" class="link">Информация</a> о следующей операции технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-NextOperationCell"]' },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «чч:мм», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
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
    attachTo: {
      element: '[data-tour-id="TaskByUser-automatic-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Откройте панель справа, выберите столбцы и экспортируйте все ПЗ по текущим фильтрам.'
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
  [tablesEnumConfig.startTime]: [
    '[data-tour-id="ExecutiveTable-Th-StartTime"]',
    '[data-tour-id="ExecutorBoardTaskRows-StartTime"]'
  ],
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
  [tablesEnumConfig.prevOperation]: [
    '[data-tour-id="ExecutiveTable-Th-PrevOperation"]',
    '[data-tour-id="ExecutiveTable-PrevOperationCell"]'
  ],
  [tablesEnumConfig.currentOperation]: [
    '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]',
    '[data-tour-id="ExecutiveTable-CurrentOperationCell"]'
  ],
  [tablesEnumConfig.nextOperation]: [
    '[data-tour-id="ExecutiveTable-Th-NextOperation"]',
    '[data-tour-id="ExecutiveTable-NextOperationCell"]'
  ]
};

export const taskByUserFooterTourSelectors = [
  '[data-tour-id="TaskByUser-PrintButton"]',
  '[data-tour-id="TaskByUser-operations-ExcelExport"]',
  '[data-tour-id="TaskByUser-automatic-ExcelExport"]'
];
