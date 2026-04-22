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
        'Быстрый фильтр для отображения только тех позиций, которые полностью готовы к передаче на комплектацию.'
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
      element: '[data-tour-id="Assembly-ScrollTable"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по Наименованию и обозначению.'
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
      title: 'Действия',
      description:
        'Меню дополнительных действий с таблицей или выбранными строками.'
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
      description: 'Миниатюра изображения сборочных единиц или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-type"]' },
    content: {
      title: 'Тип',
      description: 'Тип изделия: СБ (сборочная единица) или ИЗД ( изделие).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-designation"]' },
    content: {
      title: 'Обозначение',
      description:
        'Уникальное конструкторское обозначение сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сборочной единицы или изделия. Нажмите на название, чтобы открыть карточку сборочной единицы или изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-orderedByPz"]' },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Заказаное кол-во изделий по ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-ordered"]' },
    content: {
      title: 'Заказано на производстве',
      description: 'Общее количество изделий, которое необходимо произвести.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-startTime"]' },
    content: {
      title: 'Начало работ',
      description: 'Дата и время фактического начала работ по производству.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Требуемая дата',
      description: 'Дата, к которой необходимо завершить производство.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата',
      description:
        'Прогнозируемая дата завершения работ на основе текущего прогресса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-dateByUrgency"]'
    },
    content: {
      title: 'Срочность',
      description: 'Критическая дата, определяющая срочность заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-warehouseReadyDate"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Дата, к которой необходимо произвести сущность, по требованию склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-datePlanOrdered"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата планируемой отгрузки готовой продукции заказчику.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-orderDemand"]'
    },
    content: {
      title: 'Потребность по заказам склада и покупателя',
      description:
        'Кол-во сборочной единицы или изделий заказанного по заказам склада и покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-deficit"]'
    },
    content: {
      title: 'Дефицит',
      description:
        'Кол-во сборочной единицы или изделий необходимое для производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-countOfSclad"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Кол-во произведенных сборочных единиц или изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AssemblyTable-HeadRow-operations"]' },
    content: {
      title: 'Операции',
      description:
        'Список технологических операций. Нажмите для просмотра детального маршрута.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-completionPercent"]'
    },
    content: {
      title: 'Готовность (%)',
      description: 'Общий процент выполнения работ по изготовлению.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AssemblyTable-HeadRow-readinessToComplectation"]'
    },
    content: {
      title: 'К комплектации',
      description:
        'Количество сборочных единиц или изделий, готовых к передаче на комплектацию.'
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
