import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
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
        'Здесь можно оценить загрузку оборудования и сотрудников, посмотреть результаты работ и перейти к производственным заданиям. В подсказках используются сокращения: ПЗ — производственное задание, ЗС — заказ склада, МО — металлообработка, СБ — сборочная единица.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Metal"]' },
    content: {
      title: 'Металлообработка',
      description:
        'Открывает список работ по металлообработке деталей и их состояние.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Assembly"]' },
    content: {
      title: 'Сборка',
      description: 'Открывает список работ по сборке сущностей и их состояние.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-Tasks"]' },
    content: {
      title: 'Производственные задания',
      description:
        'Открывает список производственных заданий. В нём доступны поиск, просмотр состава, добавление позиций и создание ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Открывает сводку производства со статусами работ и выполнения операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-PT"]' },
    content: {
      title: 'Онлайн табло по ПЗ',
      description:
        'Открывает онлайн-табло с состоянием работ по производственным заданиям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Production-Nav-OnlineBoard-MO"]' },
    content: {
      title: 'Онлайн табло для МО по ПЗ сборки',
      description:
        'Показывает задания металлообработки, связанные с ПЗ сборки, и состояние изготовления деталей для сборочных работ.'
    }
  },
  // Workload Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Workload"]' },
    content: {
      title: 'Загрузка на ближайшие две недели',
      description:
        'Фильтрует по начальной и конечной датам загрузки. По умолчанию показаны 14 дней с сегодняшнего дня. Следующие дни в пределах периода появляются при прокрутке таблицы вправо.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Workload-Switch"]' },
    content: {
      title: 'Загрузка по оборудованию/исполнителю',
      description:
        'Переключает загрузку оборудования и исполнителей. Для исполнителя учитываются полные нормы активных назначенных задач досок по датам готовности и начала работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Workload-Subdivision"]' },
    content: {
      title: 'Подразделение',
      description:
        'Фильтрует по подразделению. В режиме «По исполнителю» остаются сотрудники подразделения, в режиме «По оборудованию» остаётся оборудование с типом операции этого подразделения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Workload-TypeOperation"]' },
    content: {
      title: 'Тип операции',
      description:
        'Фильтрует по типу операции, связанному с оборудованием или исполнителем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Workload-Calendar"]' },
    content: {
      title: 'Период загрузки',
      description: `Фильтрует по начальной и конечной датам загрузки. Даты раньше сегодняшнего дня недоступны. По умолчанию начало периода приходится на сегодня, а конечная дата не ограничена.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Search"]' },
    content: {
      title: 'Поиск оборудования или исполнителя',
      description: 'Поиск по наименованию оборудования или имени исполнителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Equipment"]' },
    content: {
      title: 'Оборудование',
      description:
        'Оборудование, для которого показана загрузка. По нажатию на название открывается страница его производственных заданий в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Executer"]' },
    content: {
      title: 'Исполнитель',
      description:
        'В строке указан исполнитель, для которого показана загрузка. По нажатию на фамилию в новой вкладке открывается страница его производственных заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-CreateTask"]' },
    content: {
      title: 'Создание задачи',
      description:
        'Открывает модальное окно создание задачи. Автоматически подставляет сотрудника, для которого создают задачу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadTable-Th-EquipmentNumber"]'
    },
    content: {
      title: 'Номер операции в группе',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadTable-Th-ExecuterNumber"]'
    },
    content: {
      title: 'Номер операции в группе',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadTable-Th-EquipmentOperation"]'
    },
    content: {
      title: 'Операция',
      description:
        'Тип технологической операции, связанной с оборудованием. По нажатию на название задания по этому типу открываются в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadTable-Th-ExecuterOperation"]'
    },
    content: {
      title: 'Операция / Проект',
      description:
        'Операции ПЗ и проекты активных задач сотрудника. Название операции открывает задания по её типу в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadTable-Th-Debt"]' },
    content: {
      title: 'Задолженность по операции / проекту',
      description:
        '«Есть» означает, что у операции ПЗ или проекта задач есть действующая работа с началом раньше первого дня выбранного периода. Такая ячейка выделяется красным.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadTable-Th-EquipmentDate-0"]'
    },
    content: {
      title: 'Загрузка на сегодня',
      description:
        'Красная иконка вверху ячейки означает, что в этот день нет цепочки последовательных работ. При наведении на неё появляется подсказка «Ёлочка отсутствует».<br><br>Строка «время / дельта» показывает расчётное время работ со сроком готовности сегодня и отклонение от требуемого срока в часах. Например, «06:30 / -01:00» означает 6 часов 30 минут работ и отставание на 1 час; положительная дельта означает запас времени.<br><br>Фон ячейки зелёный при положительной дельте, а при нулевой — если расчётное время больше нуля. Отрицательная дельта окрашивает фон в красный. Если оба значения равны нулю, подсветки нет.<br><br>Нижнее значение показывает загрузку по началу работ / продолжительность рабочего дня. Например, «6 ч/8 ч» — 6 часов работ с началом сегодня при 8-часовом рабочем дне. Загрузка учитывается целиком, даже если превышает рабочий день. Значение красное, если начало хотя бы одной работы назначено раньше готовности предыдущей операции или комплектующих; иначе зелёное.<br><br>Верхнее значение открывает в новой вкладке страницу «Производственные задания по оборудованию» для оборудования из этой строки. Фильтр «Дата требуемой готовности на операцию» будет установлен на сегодня.<br><br>Нижнее значение загрузки открывает ту же страницу с фильтром «Начало работ по операции» на сегодня.<br><br>Значок часов с плюсом рядом открывает «Установка рабочих часов». Настройка действует только на этот день для выбранного оборудования или исполнителя; после сохранения очередь работ пересчитывается.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadTable-Th-ExecuterDate-0"]'
    },
    content: {
      title: 'Загрузка на сегодня',
      description:
        'Красная иконка вверху ячейки означает, что в этот день нет цепочки последовательных работ. При наведении на неё появляется подсказка «Ёлочка отсутствует».<br><br>Строка «время / дельта» показывает расчётное время работ со сроком готовности сегодня и отклонение от требуемого срока в часах. Например, «06:30 / -01:00» означает 6 часов 30 минут работ и отставание на 1 час; положительная дельта означает запас времени.<br><br>Фон ячейки зелёный при положительной дельте, а при нулевой — если расчётное время больше нуля. Отрицательная дельта окрашивает фон в красный. Если оба значения равны нулю, подсветки нет.<br><br>Нижнее значение показывает загрузку по началу работ / продолжительность рабочего дня. Например, «6 ч/8 ч» — 6 часов работ с началом сегодня при 8-часовом рабочем дне. Загрузка учитывается целиком, даже если превышает рабочий день. Значение красное, если начало хотя бы одной работы назначено раньше готовности предыдущей операции или комплектующих; иначе зелёное.<br><br>Верхнее значение открывает в новой вкладке страницу «Производственные задания по исполнителю» для исполнителя из этой строки. Фильтр «Дата требуемой готовности на операцию» будет установлен на сегодня.<br><br>Нижнее значение загрузки открывает ту же страницу с фильтром «Начало работ по операции» на сегодня.<br><br>Значок часов с плюсом рядом открывает «Установка рабочих часов». Настройка действует только на этот день для выбранного оборудования или исполнителя; после сохранения очередь работ пересчитывается.'
    }
  },
  // Users Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Users"]' },
    content: {
      title: 'Исполнители по производственным заданиям',
      description:
        'Сводка назначенных работ сотрудников выбранного подразделения по активным ПЗ с незакрытой потребностью склада.<br><br>«Занятость исполнителя» показывает весь оставшийся объём назначенных работ. «Занятость на данный момент» показывает объём, который уже можно выполнять, с разбивкой по типам операций. Для последующих операций учитывается количество, выполненное на предыдущем этапе и ещё не выполненное на текущем.<br><br>В показателях «ЗС/ПЗ» слева указаны данные по заказам склада, справа — по производственным заданиям.<br><br>По нажатию на строку сотрудника или его операции ниже открывается список его активных ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Switch"]' },
    content: {
      title: 'Подразделение исполнителей',
      description:
        'Фильтрует по подразделению сотрудника: «Сборка», «Склад» или «Металлообработка». По умолчанию выбрана «Сборка». При смене подразделения список сотрудников обновляется, а показанный ниже список ПЗ предыдущего сотрудника скрывается.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Actions"]' },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Онлайн табло по ПЗ», «ПЗ по исполнителю».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Tabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Номер сотрудника в системе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Name"]' },
    content: {
      title: 'Исполнитель',
      description: 'ФИО сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountPos"]' },
    content: {
      title: 'Общая занятость: позиции ЗС/ПЗ',
      description:
        'Количество уникальных сущностей, по которым сотруднику назначена работа. Слева показан счётчик по ЗС, справа — по ПЗ. Несколько операций по одной позиции одного ПЗ учитываются один раз.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-CountEntity"]' },
    content: {
      title: 'Общая занятость: количество ЗС/ПЗ',
      description:
        'Сумма оставшегося количества по всем назначенным сотруднику операциям: слева — для закрытия заказов склада, справа — для выполнения ПЗ. Выполненное количество исключается. Если одна деталь проходит несколько операций этого сотрудника, остаток учитывается по каждой операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimeStorage"]' },
    content: {
      title: 'Общая занятость: время по ЗС',
      description:
        'Нормативное время оставшихся назначенных работ для закрытия заказов склада. Учитываются ещё не выполненное количество и нормы каждой операции, включая работу, которая пока ждёт предыдущего этапа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Workload-TimePT"]' },
    content: {
      title: 'Общая занятость: время по ПЗ',
      description:
        'Нормативное время всех оставшихся назначенных сотруднику работ по ПЗ, включая работу, которая пока ждёт предыдущего этапа. При разделении операции учитывается назначенная сотруднику часть.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountPos"]' },
    content: {
      title: 'Текущая занятость: позиции ЗС/ПЗ',
      description:
        'Количество позиций с доступной работой по типу операции, указанному справа: слева — по ЗС, справа — по ПЗ. Для первой операции учитывается оставшаяся работа, для последующих — наличие количества, уже выполненного на предыдущей операции и ещё не выполненного на текущей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-CountEntity"]' },
    content: {
      title: 'Текущая занятость: количество ЗС/ПЗ',
      description:
        'Количество единиц продукции, доступных сотруднику по типу операции в этой строке: слева — для заказов склада, справа — для ПЗ. Для первой операции это оставшееся количество. Для последующих — количество, выполненное на предыдущей операции, за вычетом уже выполненного на текущей. Доступна и часть партии.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimeStorage"]' },
    content: {
      title: 'Текущая занятость: время по ЗС',
      description:
        'Нормативное время доступной сейчас работы для закрытия заказов склада по типу операции в этой строке. Рассчитывается по количеству, которое можно передать на текущую операцию, за вычетом уже выполненного.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Current-TimePT"]' },
    content: {
      title: 'Текущая занятость: время по ПЗ',
      description:
        'Нормативное время для объёма работ по ПЗ, доступного к выполнению сейчас, в разрезе типа операции. Объём, ожидающий предыдущего этапа, учтён в блоке «Занятость исполнителя».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTable-Th-Operations"]' },
    content: {
      title: 'Разбивка по операциям',
      description:
        'Тип операции, к которому относятся показатели блока «Занятость на данный момент». У сотрудника может быть несколько строк с разными типами операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-Print"]' },
    content: {
      title: 'Печать сводки исполнителей',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTask-ExcelExport"]' },
    content: {
      title: 'Сводка исполнителей в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  // ПЗ выбранного исполнителя
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Number"]'
    },
    content: {
      title: 'Номер строки в списке ПЗ исполнителя',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-PTNumber"]'
    },
    content: {
      title: 'Номер производственного задания',
      description:
        'Номер связанного ПЗ. По нажатию открываются сведения о задании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-DateCreate"]'
    },
    content: {
      title: 'Дата создания ПЗ',
      description:
        'Дата, когда производственное задание было создано в системе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Type"]'
    },
    content: {
      title: 'ПЗ на сборку или металлообработку',
      description: 'Вид работ в задании: сборка или металлообработка (МО).'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Time"]'
    },
    content: {
      title: 'Расчётное время выполнения ПЗ',
      description:
        'Общее расчётное время всего производственного задания в часах и минутах.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Percent"]'
    },
    content: {
      title: 'Общий процент выполнения',
      description:
        'В этой сводке отображается 0 %. Фактическое выполнение отражено в отметках операций в карточке ПЗ, которая открывается по номеру задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-DateExec"]'
    },
    content: {
      title: 'Срок выполнения ПЗ',
      description: 'Плановая дата выполнения производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Desc"]'
    },
    content: {
      title: 'Описание ПЗ',
      description: 'Описание, указанное в производственном задании.'
    }
  },
  // Equipment Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Equipment"]' },
    content: {
      title: 'Оборудование по производственным заданиям металлообработки',
      description:
        'Сводка назначенных оборудованию работ по ПЗ. «Занятость на ПЗ» показывает весь оставшийся объём работ, включая операции, которые ожидают предыдущего этапа. «Занятость на данный момент» показывает показатели текущего этапа с разбивкой по типам операций.<br><br>Каждая назначенная операция или её часть с невыполненным объёмом учитывается как отдельная позиция. Количество продукции суммируется по этим операциям, время рассчитывается по их нормативам.<br><br>По нажатию на основную строку оборудования ниже открываются его активные производственные задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTask-OperationTypeFilter"]'
    },
    content: {
      title: 'Отбор по типу операции',
      description:
        'Фильтрует по типу операции, назначенной оборудованию. В сводке остаётся оборудование с работами выбранного типа; количество позиций, количество продукции и время рассчитываются по этим работам. В списке можно искать тип операции по названию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Actions"]' },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступны: «ПЗ по оборудованию».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Name"]' },
    content: {
      title: 'Наименование оборудования',
      description: 'Наименование оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountPos"]'
    },
    content: {
      title: 'Общая занятость: позиции ПЗ',
      description:
        'Количество назначенных оборудованию операций или их частей с невыполненным объёмом. Каждая учитывается отдельно, даже если несколько операций относятся к одной детали в одном ПЗ. Одна позиция может включать несколько единиц продукции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Workload-CountEntity"]'
    },
    content: {
      title: 'Общая занятость: количество продукции',
      description:
        'Сумма количества, которое осталось выполнить по всем назначенным оборудованию операциям. При разделении операции учитывается часть, назначенная этому оборудованию. Если одна деталь проходит на нём несколько операций, остаток учитывается по каждой операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Workload-Time"]' },
    content: {
      title: 'Общая занятость: время',
      description:
        'Нормативное время всего оставшегося объёма назначенных оборудованию работ. Учитываются подготовительное, основное и вспомогательное время операций и количество, которое ещё нужно выполнить. Включает работы, ожидающие предыдущего этапа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountPos"]'
    },
    content: {
      title: 'Текущая занятость: позиции ПЗ',
      description:
        'Количество позиций текущей занятости по типу операции. Позиция соответствует назначенной оборудованию операции или её части. Объём и время работ указаны в столбцах «Кол-во сущностей» и «Время, чч:мм».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="EquipmentTable-Th-Current-CountEntity"]'
    },
    content: {
      title: 'Текущая занятость: количество продукции',
      description:
        'Количество единиц продукции, учтённое для текущего этапа по типу операции в этой строке. Для последующих операций учитывается объём, выполненный на предыдущей операции и ещё не выполненный на текущей. При разделении операции учитывается часть, назначенная этому оборудованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Current-Time"]' },
    content: {
      title: 'Текущая занятость: время',
      description:
        'Нормативное время объёма работ, учтённого на текущем этапе по типу операции в этой строке. Рассчитывается по нормам операции и количеству продукции в соседнем столбце.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTable-Th-Operations"]' },
    content: {
      title: 'Операции оборудования',
      description:
        'Тип операции. Для одного оборудования могут быть показаны разные типы операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTask-Print"]' },
    content: {
      title: 'Печать сводки оборудования',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="EquipmentTask-ExcelExport"]' },
    content: {
      title: 'Сводка оборудования в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Number"]'
    },
    content: {
      title: 'Номер строки в списке ПЗ оборудования',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-PTNumber"]'
    },
    content: {
      title: 'Номер производственного задания',
      description:
        'Номер связанного ПЗ. По нажатию открываются сведения о задании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-DateCreate"]'
    },
    content: {
      title: 'Дата создания ПЗ',
      description:
        'Дата, когда производственное задание было создано в системе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Type"]'
    },
    content: {
      title: 'ПЗ на сборку или металлообработку',
      description: 'Вид работ в задании: сборка или металлообработка (МО).'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Time"]'
    },
    content: {
      title: 'Расчётное время выполнения ПЗ',
      description:
        'Общее расчётное время всего производственного задания в часах и минутах.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Percent"]'
    },
    content: {
      title: 'Общий процент выполнения',
      description:
        'В этой сводке отображается 0 %. Фактическое выполнение отражено в отметках операций в карточке ПЗ, которая открывается по номеру задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-DateExec"]'
    },
    content: {
      title: 'Срок выполнения ПЗ',
      description: 'Плановая дата выполнения производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="EquipmentTask-ProductionTasks"] [data-tour-id="EntityTaskTable-Th-Desc"]'
    },
    content: {
      title: 'Описание ПЗ',
      description: 'Описание, указанное в производственном задании.'
    }
  },
  // Results Accordion
  {
    attachTo: { element: '[data-tour-id="Production-Accordion-Results"]' },
    content: {
      title: 'Результаты работ за период',
      description:
        'Сводка выполненных работ по исполнителям за выбранный период. Учитываются неархивные отметки выполнения операций без брака.<br><br>«Кол-во позиций» суммирует количество из отметок, «Кол-во сущностей» показывает счётчик учтённых производственных объектов, «Затраченное время» рассчитывается по нормативам операций. Сотрудники без учтённых отметок за период показаны с нулевыми показателями.<br><br>Таблица учитывает выбранные период и подразделение. По двойному нажатию на строку в новой вкладке открывается страница «Результаты работы» с тем же периодом и исполнителем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Calendar"]' },
    content: {
      title: 'Период результатов работ',
      description:
        'Фильтрует по дате выполнения операции, указанной в отметке, за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Switch"]' },
    content: {
      title: 'Подразделение в результатах работ',
      description:
        'Фильтрует по подразделению исполнителя: «Сборка», «Склад» или «Металлообработка». В режиме «Все» показаны сотрудники всех трёх подразделений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Number"]' },
    content: {
      title: 'Номер строки отчёта',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Tabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер исполнителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Name"]' },
    content: {
      title: 'ФИО исполнителя',
      description: 'ФИО сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountPos"]' },
    content: {
      title: 'Количество позиций',
      description:
        'Сумма количества из учтённых отметок выполнения операций за выбранный период. Выполненный объём учитывается по каждой операции: одна деталь может участвовать в показателе несколько раз, если сотрудник отметил выполнение разных операций по ней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-CountEntity"]' },
    content: {
      title: 'Количество сущностей',
      description:
        'Количество производственных сущностей, по которым учтены отметки исполнителя за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultsTable-Th-Time"]' },
    content: {
      title: 'Затраченное время, чч:мм',
      description:
        'Нормативное время работ, выполненных исполнителем за выбранный период. Для каждой учтённой отметки рассчитывается время операции по подготовительному, основному и вспомогательному времени и количеству в отметке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-Print"]' },
    content: {
      title: 'Печать результатов работ',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="Results-ExcelExport"]' },
    content: {
      title: 'Результаты работ в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  }
];
