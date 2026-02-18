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
        'Здесь вы можете просматривать и анализировать детальную статистику по выполненным производственным операциям сотрудников за выбранный период.'
    }
  },

  // --- Filters ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-Calendar"]' },
    content: {
      title: 'Период',
      description:
        'Выбор диапазона дат. Позволяет просмотреть результаты работы за конкретный день, неделю или месяц.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-SelectEmployee"]' },
    content: {
      title: 'Сотрудники',
      description:
        'Быстрый выбор сотрудников для фильтрации списка. Можно выбрать одного или нескольких исполнителей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-SelectOperation"]' },
    content: {
      title: 'Тип операции',
      description:
        'Фильтрация результатов по конкретному виду работ (например, Металлообработка, Сборка и т.д.).'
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
      title: 'Примечание',
      description:
        'Иконка индикации наличия примечания. Нажмите, чтобы прочитать комментарий к работе.'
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
        'ФИО исполнителя. Нажмите, чтобы открыть краткую информацию о сотруднике.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Date"]' },
    content: {
      title: 'Дата',
      description: 'Дата фактического выполнения операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Operation"]' },
    content: {
      title: 'Операция',
      description: 'Наименование выполненной технологической операции.'
    }
  },

  // --- Essence Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Image-0"]' },
    content: {
      title: 'Изображение',
      description: 'Миниатюра чертежа. Нажмите для увеличения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Type-1"]' },
    content: {
      title: 'Тип',
      description: 'Категория объекта (Деталь, Сборочная единица, Изделие).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ResultWork-TheadRow2-Designation-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Чертежный номер или артикул.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Name-3"]' },
    content: {
      title: 'Наименование',
      description: 'Название объекта. Нажмите, чтобы открыть полную карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Quantity-4"]' },
    content: {
      title: 'Кол-во',
      description: 'Количество обработанных единиц.'
    }
  },

  // --- Time in Mark ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow1-Timeinmark"]' },
    content: {
      title: 'Время по отметке',
      description:
        'Фактическое время, затраченное на выполнение согласно системе фиксации.'
    }
  },

  // --- Time One Item Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Pretime-5"]' },
    content: {
      title: 'ПЗ (шт.)',
      description: 'Подготовительно-заключительное время на штуку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Auxtime-6"]' },
    content: {
      title: 'Всп. (шт.)',
      description: 'Вспомогательное время на штуку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Machtime-7"]' },
    content: {
      title: 'Осн. (шт.)',
      description: 'Основное машинное время на штуку.'
    }
  },

  // --- Time Party Group Headers ---
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Pretime-8"]' },
    content: {
      title: 'ПЗ (партия)',
      description: 'Подготовительно-заключительное время на партию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Auxtime-9"]' },
    content: {
      title: 'Всп. (партия)',
      description: 'Вспомогательное время на партию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ResultWork-TheadRow2-Machtime-10"]' },
    content: {
      title: 'Осн. (партия)',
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
