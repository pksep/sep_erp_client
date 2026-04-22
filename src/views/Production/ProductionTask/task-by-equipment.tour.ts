import { TourStep } from '@/stores/onboarding';

/**
 * @title Производственные задания по оборудованию
 * @type Страница
 */
export const taskByEquipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Производственные задания по оборудованию',
      description:
        'Рабочий список операций для выбранного оборудования. Здесь планируют очередь, проверяют сроки и остатки, меняют оборудование при необходимости и создают отметки выполнения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Label"]' },
    content: {
      title: 'Оборудование',
      description:
        'Оборудование, для которого открыт список. В таблице остаются актуальные операции МО, назначенные на этот ресурс и не относящиеся к архивным ПЗ.'
    }
  },
  // Workload Accordion
  {
    attachTo: {
      element: '[data-tour-id="TaskByEquipment-Accordion-Workload"]'
    },
    content: {
      title: 'Загрузка оборудования',
      description: 'Короткая сводка по ближайшим дням: есть ли просрочка и сколько нормативного времени уже запланировано на каждую дату.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Номер строки в текущем списке. Он нужен только для удобства просмотра и меняется при фильтрации или сортировке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Executer"]' },
    content: {
      title: 'Оборудование',
      description:
        'Станок или рабочее место, на котором должна выполняться работа. В ПЗ по оборудованию здесь видно текущее назначение операции, а при необходимости можно выбрать другой доступный ресурс.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="WorkloadExecuterTable-Th-Debt"]' },
    content: {
      title: 'Задолжность',
      description:
        'Подсказывает, есть ли работы, которые должны были начаться раньше выбранного периода. Красное «Есть» означает, что у оборудования уже накопилась просроченная нагрузка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-0"]'
    },
    content: {
      title: 'Дата',
      description:
        'Загрузка на конкретный день. Первая часть значения — сколько нормативного времени запланировано, вторая — запас или отставание относительно нужной готовности. Зеленый цвет означает запас, красный — просрочку или уже прошедшую дату.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkloadExecuterTable-Th-Date-1"]'
    },
    content: {
      title: 'Дата',
      description: 'Загрузка на конкретный день. Первая часть значения — сколько нормативного времени запланировано, вторая — запас или отставание относительно нужной готовности. Зеленый цвет означает запас, красный — просрочку или уже прошедшую дату.'
    }
  },
  // Filters
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Date"]' },
    content: {
      title: 'Дата',
      description: 'Начало планирования для выбранного оборудования. После изменения очередь пересчитывается от новой даты и времени.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Time"]' },
    content: {
      title: 'Время',
      description: 'Начало планирования для выбранного оборудования. После изменения очередь пересчитывается от новой даты и времени.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Range"]' },
    content: {
      title: 'Диапазон дат',
      description: 'Оставляет в таблице только работы, начало которых попадает в выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Filter-Settings"]' },
    content: {
      title: 'Конфигурация таблиц',
      description: 'Открывает настройку видимости колонок. Можно оставить только те показатели, которые нужны для текущей работы.'
    }
  },
  // Search
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Ищет по наименованию или обозначению детали. Результат строится заново по текущему оборудованию, ПЗ и выбранному периоду.'
    }
  },
  // Executive Table Headers
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Drag"]' },
    content: {
      title: 'Перетаскивание',
      description: 'Позволяет вручную поменять очередь операций на оборудовании. После изменения порядок влияет на расчет начала и плановой готовности работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Popup"]' },
    content: {
      title: 'Меню действий',
      description: 'Открывает полезные переходы по позиции: заказы, где участвует деталь, и ПЗ по родительским изделиям. Это помогает понять, почему работа попала в план.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Number"]' },
    content: {
      title: '№',
      description: 'Номер строки в текущем списке. Он нужен только для удобства просмотра и меняется при фильтрации или сортировке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NumberPT"]' },
    content: {
      title: '№ ПЗ',
      description: 'Номер задания, в рамках которого выполняется операция. По нему удобно свериться с общей таблицей ПЗ или открыть карточку задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Equipment"]' },
    content: {
      title: 'Оборудование',
      description:
        'Станок или рабочее место, на котором должна выполняться работа. В ПЗ по оборудованию здесь видно текущее назначение операции, а при необходимости можно выбрать другой доступный ресурс.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateExecute"]' },
    content: {
      title: 'Дата выполнения',
      description: 'Для ПЗ это плановый срок, к которому задание должно быть выполнено. В отметках это уже фактическая дата, когда часть работы закрыли.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Description"]' },
    content: {
      title: 'Описание',
      description: 'Рабочий комментарий к ПЗ. Здесь обычно оставляют пояснения по партии, ограничения или другую информацию, важную для планирования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Mark"]' },
    content: {
      title: 'Создать отметку',
      description: 'Открывает форму, где фиксируют выполненное количество, дату и время работы по операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Type"]' },
    content: {
      title: 'Тип',
      description: 'Подсказывает, что перед вами: деталь, сборка, изделие или направление ПЗ. Так проще понять, к какому производственному процессу относится строка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Image"]' },
    content: {
      title: 'Изображение',
      description: 'Миниатюра из карточки позиции. Помогает быстрее узнать деталь, сборку или изделие без открытия карточки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Код или обозначение позиции, по которому ее обычно ищут в работе. Особенно полезно, когда названия похожи, а выбрать нужно конкретную деталь, сборку или изделие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Понятное название позиции, операции или оборудования. Обычно по нему проще всего сориентироваться в строке, а клик открывает карточку с подробностями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-StartTime"]' },
    content: {
      title: 'Начало работ',
      description: 'Когда операция должна начаться по текущей очереди оборудования. Подсветка помогает заметить, если работа поставлена слишком рано или пересекается с предыдущим этапом.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-RequiredTime"]' },
    content: {
      title: 'Дата требуемой готовности',
      description: 'Крайний срок, к которому операция нужна следующему этапу или всему ПЗ. Это контрольная дата для сравнения с планом.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-CalculatedDate"]' },
    content: {
      title: 'Дата планируемой готовности',
      description: 'Когда операция будет готова по текущему плану оборудования. Если дата позже требуемой, это сигнал о риске задержки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DeltaTime"]' },
    content: {
      title: 'Дельта по времени',
      description: 'Разница между плановой и требуемой готовностью. Плюс означает запас, минус — отставание, которое может сдвинуть следующие этапы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-DateShipment"]' },
    content: {
      title: 'Расчетное время',
      description: 'Сколько времени по нормам нужно на серию в этой операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountByProductionTask"]'
    },
    content: {
      title: 'Кол-во по ПЗ',
      description: 'Сколько этой позиции нужно изготовить в данном ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Remaining"]' },
    content: {
      title: 'Осталось сделать',
      description: 'Сколько еще не закрыто по операции. Если отметок пока нет, обычно это весь объем по ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-TimeToPrepare"]' },
    content: {
      title: 'Время на изготовление',
      description: 'Сколько времени по нормам займет оставшийся объем текущей операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-Operation"]' },
    content: {
      title: 'Операции',
      description: 'Операция, с которой связана строка: название, количество, нормативное время и контрольные даты.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-PrevOperation"]' },
    content: {
      title: 'Предыдущая операция',
      description: 'Предыдущий этап маршрута. По нему видно, готова ли позиция к текущей операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CurrentOperation"]'
    },
    content: {
      title: 'Текущая операция',
      description: 'Этап, который сейчас назначен на выбранное оборудование. Здесь видны количество, сроки и нормативное время.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ExecutiveTable-Th-NextOperation"]' },
    content: {
      title: 'Следующая операция',
      description: 'Следующий этап маршрута. Полезно видеть, кого текущая работа может задержать дальше по цепочке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-DateExecuteMark"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Дата конкретной отметки по операции. Это факт выполнения, а не плановый срок всего ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-TimeExecuteMark"]'
    },
    content: {
      title: 'Время ч/мин',
      description: 'Время, указанное в отметке выполнения. Это факт, который ввели при закрытии работы, а не расчетный план.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExecutiveTable-Th-CountComplitedMark"]'
    },
    content: {
      title: 'Кол-во, собрано',
      description: 'Сколько закрыто этой отметкой. Все такие отметки уменьшают остаток по операции.'
    }
  },
  // Button
  {
    attachTo: { element: '[data-tour-id="TaskByEquipment-Print"]' },
    content: {
      title: 'Печать',
      description: 'Готовит печатную версию текущего списка с выбранным оборудованием, загрузкой и видимыми колонками.'
    }
  }
];
