import type { TourStep } from '@/stores/onboarding';

/**
 * @title Сборка
 * @type Страница
 */
export const assemblyTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Assembly-Main"]' },
    content: {
      title: 'Сборка',
      description:
        'Список сборочных единиц и изделий в производстве. Здесь можно отслеживать сроки изготовления, заказанное количество, готовность к комплектации и сборке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-DetalByOperation"]' },
    content: {
      title: 'Сборка по операциям',
      description:
        'Открывает список технологических операций сборки для перехода к работам по выбранной операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказам',
      description:
        'Фильтрует по выбранным заказам склада или заказам покупателей из задач на отгрузку. <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Подробнее о фильтре</a>.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий или сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-TypeFilter"]' },
    content: {
      title: 'Тип',
      description:
        'Фильтрует по типу позиции: СБ — сборочная единица, ИЗД — изделие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ReadinessFilter"]' },
    content: {
      title: 'Готовность к сборке',
      description: 'Фильтрует по готовности к сборке: «Да» или «Нет».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ExecutorFilter"]' },
    content: {
      title: 'Исполнители',
      description: 'Фильтрует по выбранному исполнителю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ChipReadiness"]' },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Фильтрует по готовности к комплектации: оставляет сборочные единицы и изделия, для которых можно скомплектовать хотя бы один набор.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ChipNotOrdered"]' },
    content: {
      title: 'Не заказано по ПЗ',
      description:
        'Фильтрует по отсутствию производственных заданий: оставляет позиции, не заказанные по ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Assembly-Search"]'
    },
    content: {
      title: 'Поиск',
      description:
        'Поиск по обозначению и наименованию сборочной единицы или изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-TotalCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description: 'Выбирает все строки текущего списка для действий с ними.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Список заказов», «Документы», «Примечание» и «Принадлежность».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-image"]' },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-type"]' },
    content: {
      title: 'Тип',
      description: 'Тип позиции: СБ — сборочная единица, ИЗД — изделие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-startTime"]' },
    content: {
      title: 'Начало работ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" rel="noopener noreferrer" class="link">Дата и время</a> начала первой операции изготовления сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Assembly-HeadRow-WorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer">Разница</a> между началом первой операции и готовностью комплектующих или материалов, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Разница</a> между расчётным началом работ и началом первой операции, в рабочих часах.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым должна быть завершена последняя операция изготовления сущности. Нажмите на дату, чтобы открыть «Список заказов».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculate-needs-time" target="_blank" rel="noopener noreferrer" class="link">Дата и время</a> окончания последней операции изготовления сущности.<br><br>Формула: Начало последней операции + Время её выполнения.<br><br>Расчёт учитывает рабочий календарь оборудования или исполнителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-productionDelay"]'
    },

    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Разница</a> между требуемым временем готовности и расчётной датой изготовления, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Требуемое время готовности − Расчётная дата изготовления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-ordered"]' },
    content: {
      title: 'Заказано на складе',
      description:
        'Количество сущностей, заказанное складом у производства и ещё не оприходованное.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-readinessToComplectation"]'
    },
    content: {
      title: 'Готово к комплектации',
      description:
        'Количество сущностей, для которых уже можно скомплектовать наборы из доступных комплектующих.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-completionToBuild"]'
    },
    content: {
      title: 'Готовность к сборке',
      description:
        'Количество скомплектованных наборов / количество, переданное в сборку и ещё не оприходованное.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-timeComplete"]'
    },
    content: {
      title: 'Время на сборку, чч:мм',
      description:
        'Суммарное расчётное время сборочных операций для количества, заказанного на склад и ещё не оприходованного.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ColumnButton"]' },
    content: {
      title: 'Столбцы для печати',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ExcelExportButton"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ArchiveButton"]' },
    content: {
      title: 'Архив',
      description:
        'Открывает подтверждение переноса выбранных сборочных единиц или изделий в архив.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ExcelExportAction"]' },
    content: {
      title: 'Экспортировать',
      description: 'Экспортирует данные таблицы в Excel с выбранными столбцами.'
    }
  }
];
