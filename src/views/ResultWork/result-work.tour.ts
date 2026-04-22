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
        'Выбор диапазона дат. Позволяет просмотреть результаты работы за конкретный день, неделю или месяц.'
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
      description:
        'Фильтрация по выбранной операции технологического процесса'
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
      description: 'Быстрый поиск по таблице (наименование, обозначение).'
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
      description: 'Порядковый номер записи в списке.'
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
      description: 'Изображение изделия.'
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
      description: 'Обозначение сущности. Необходимо для удобного поиска сущностей с одинаковым или похожим названием. Уникальное поле. При нажатии открывается карточка краткой информации о сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Name-3"]' },
    content: {
      title: 'Наименование',
      description: 'Название сущности. При нажатии открывается карточка краткой информации о сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Quantity-4"]' },
    content: {
      title: 'Кол-во',
      description: 'Количество выполненных операций технологического процесса в отметке о выполнении.'
    }
  },

  // --- Time in Mark ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Timeinmark"]' },
    content: {
      title: 'Время по отметке',
      description:
        'Фактическое время, затраченное на выполнение.'
    }
  },

  // --- Time One Item Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Pretime-5"]' },
    content: {
      title: 'Подготовительное время',
      description: 'Подготовительное время на единицу изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Auxtime-6"]' },
    content: {
      title: 'Вспомогательное время',
      description: 'Вспомогательное время на единицу изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Machtime-7"]' },
    content: {
      title: 'Основное время',
      description: 'Основное время на единицу изделия.'
    }
  },

  // --- Time Party Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Pretime-8"]' },
    content: {
      title: 'Подготовительное время',
      description: 'Подготовительное время на партию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Auxtime-9"]' },
    content: {
      title: 'Вспомогательное время',
      description: 'Вспомогательное время на партию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Machtime-10"]' },
    content: {
      title: 'Основное время',
      description: 'Основное время на партию.'
    }
  },

  // --- Totals ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Alltime"]' },
    content: {
      title: 'Итоговое время',
      description: 'Суммарное расчетное время выполнения операции.'
    }
  },

  // --- Controls ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-Print"]' },
    content: {
      title: 'Печать',
      description: 'Формирование печатной формы текущего отчета.'
    }
  }
];
