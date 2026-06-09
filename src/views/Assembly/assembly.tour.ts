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
      title: 'Фильтр по заказам',
      description:
        'Позволяет отфильтровать список сборок по конкретным заказам (СБЕД или ИЗД).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрация списка по родительским изделиям, в состав которых входят отображаемые сборки.'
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
      title: 'Заказано на производстве',
      description: 'Кол-во: заказано на производстве.'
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
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-operations"]' },
    content: {
      title: 'Операции',
      description:
        'Список технологических операций. Нажмите для просмотра производственный пути.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-completionPercent"]'
    },
    content: {
      title: 'Готовность (%)',
      description:
        '(число сделанных отметок / "Заказано на производстве") * 100%'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-readinessToComplectation"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description:
        'Планируемое время изготовления последней дефицитной детали/сборки/материала.'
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
    attachTo: {
      element: '[data-tour-id="Assembly-ScrollTable"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию и обозначению.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-ColumnButton"]' },
    content: {
      title: 'Столбцы для печати',
      description: 'Настройка видимости столбцов для вывода таблицы на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Assembly-PrintButton"]' },
    content: {
      title: 'Экспорт в Excel',
      description: 'Выгрузка текущего содержимого таблицы в файл формата Excel.'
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
