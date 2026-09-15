import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для страницы Сборка
 * @type Страница
 */
export const assemblyTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Assembly-Main"]' },
    content: {
      title: 'Сборка',
      description:
        'Эта страница предназначена для управления процессом сборки изделий. Здесь вы можете видеть заказы, отслеживать статус готовности и управлять производственными заданиями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-DetalByOperation"]' },
    content: {
      title: 'Сборка по операциям',
      description:
        'Переключение в режим просмотра и управления сборкой по отдельным технологическим операциям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-TypeFilter"]' },
    content: {
      title: 'Тип сортировки',
      description:
        'Сортировка списка типу сущности (СБ - сборочная единица, ИЗД - изделие).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ReadinessFilter"]' },
    content: {
      title: 'Готовность к сборке',
      description:
        'Фильтрация позиций по статусу готовности комплектующих для начала сборки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ExecutorFilter"]' },
    content: {
      title: 'Исполнители',
      description: 'Фильтрация по сотрудникам, назначенным на выполнение работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ChipReadiness"]' },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ChipNotOrdered"]' },
    content: {
      title: 'Не заказано по ПЗ',
      description:
        'Фильтр для отображения позиций, на которые еще не оформлены производственные задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Assembly-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию и обозначению.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-TotalCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description:
        'Чекбокс для выбора всех отображаемых строк в таблице для массовых действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-Popover"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна: заказы, документы, приммечание, принадлежность.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в текущем списке.'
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
      description: 'Тип изделия: СБ (сборочная единица) или ИЗД (изделие).'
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
        'Наименование сущности. Нажмите на название, чтобы открыть карточку сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-orderedByPz"]' },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Сумма всех "Потребность по ПЗ" на конкретную сущность.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-ordered"]' },
    content: {
      title: 'Заказано на складе',
      description: 'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-startTime"]' },
    content: {
      title: 'Начало работ',
      description:
        'Начало работ это самая ранняя начало работ на самое раннее производственное задание, на второй операции этой сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемая дата',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля дата плановой готовности на операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        'Расчётное начало работ минус начало работ той же операции, в рабочих часах. Если одной из дат нет, отображается прочерк.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-startTimeDelay"]'
    },
    content: {
      title: 'Просрочка начала работ',
      description: 'Начало работ - готовность к комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-productionDelay"]'
    },

    content: {
      title: 'Просрочка изготовления, ч',
      description: 'Требуемая дата готовности – Расчётная дата изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-complectataionReadiness"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-readinessToComplectation"]'
    },
    content: {
      title: 'Готово к комплектации',
      description: 'Готовое к комплектации число сборок.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-completionToBuild"]'
    },
    content: {
      title: 'Готовность к сборке',
      description: 'Статус обеспеченности комплектующими для начала сборки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-timeComplete"]'
    },
    content: {
      title: 'Время на изготовление',
      description: 'Нормативное или фактическое время на изготовление.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ExcelExportButton"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Выбор столбцов и постановка в общую очередь полного списка с текущими фильтрами и сортировкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ArchiveButton"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение выбранных позиций в архив.'
    }
  }
];
