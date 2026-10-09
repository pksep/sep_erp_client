import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для страницы Результаты работы
 * @type Страница
 */
export const resultWorkTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ResultWork-Main"]' },
    content: {
      title: 'Результаты работы',
      description:
        'На этой странице можно просматривать и анализировать статистику по выполненным операциям сотрудниками за выбранный период.'
    }
  },

  // --- Filters ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-Calendar"]' },
    content: {
      title: 'Фильтр по дате',
      description:
        'Выбор диапазона дат. Позволяет просмотреть результаты работы за конкретный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-SelectEmployee"]' },
    content: {
      title: 'Сотрудники',
      description:
        'Выбор сотрудников для фильтрации списка. Можно выбрать одного или нескольких исполнителей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-SelectOperation"]' },
    content: {
      title: 'Тип операции',
      description: 'Фильтрация по выбранной операции технологического процесса'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-Clear"]' },
    content: {
      title: 'Сбросить',
      description:
        'Очистка всех примененных фильтров и возврат к исходному списку.'
    }
  },

  // --- Table Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-Table-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'Быстрый поиск по таблице по наименованию и обозначению сущности).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-More"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна Примечание.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Tabelnumber"]' },
    content: {
      title: 'Табельный номер',
      description: 'Уникальный номер сотрудника в системе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Employee"]' },
    content: {
      title: 'Сотрудник',
      description:
        'ФИО исполнителя. При нажатии открывается модальное окно Информация о пользователе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Date"]' },
    content: {
      title: 'Дата',
      description: 'Дата выполнения операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Operation"]' },
    content: {
      title: 'Операция',
      description: 'Название выполненной операции технологического процесса.'
    }
  },

  // --- Essence Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Image-0"]' },
    content: {
      title: 'Изображение',
      description: 'Превью сущности'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Type-1"]' },
    content: {
      title: 'Тип',
      description: 'Тип объекта (Деталь, Сборочная единица, Изделие).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ResultWork-TheadRow2-Designation-2"]'
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение сущности. При нажатии открывается карточка краткой информации о сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Name-3"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности. При нажатии открывается карточка краткой информации о сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Quantity-4"]' },
    content: {
      title: 'Кол-во',
      description:
        'Количество выполненных операций технологического процесса в отметке о выполнении.'
    }
  },

  /* --- Time in Mark ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Timeinmark"]' },
    content: {
      title: 'Время по отметке',
      description: 'Стандартная формула времени (подготовительное время + (основное время + вспомогательное) * Кол-во ). Время и операция берутся из отметки, Кол-во = "Кол-во выполненных сущностей".'
    }
  },
  */
  // --- Time One Item Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Pretime-5"]' },
    content: {
      title: 'Подготовительное время',
      description: 'Подготовительное время по прикрепленной к отметке операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Auxtime-6"]' },
    content: {
      title: 'Вспомогательное время',
      description: 'Вспомогательное время по прикрепленной к отметке операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Machtime-7"]' },
    content: {
      title: 'Основное время',
      description: 'Основное время по прикрепленной к отметке операции.'
    }
  },

  // --- Time Party Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Pretime-8"]' },
    content: {
      title: 'Подготовительное время',
      description: 'Подготовительное время по прикрепленной к отметке операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Auxtime-9"]' },
    content: {
      title: 'Вспомогательное время',
      description:
        '"Вспомогательное время по операции" * "Кол-во выполненных сущностей"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Machtime-10"]' },
    content: {
      title: 'Основное время',
      description:
        '"Основное время по операции" * "Кол-во выполненных сущностей"'
    }
  },

  // --- Totals ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Alltime"]' },
    content: {
      title: 'Итоговое время',
      description: 'Фактическое время выполнения всей партии в отметке.'
    }
  },

  // --- Controls ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Открывает выбор столбцов для выгрузки результатов работы в файл Excel.'
    }
  }
];
