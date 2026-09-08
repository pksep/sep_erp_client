import type { TourStep } from '@/stores/onboarding';

/**
 * @title Операции сборки
 * @type Страница
 */
export const operationAssembleTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OperationAssemble-Main"]' },
    content: {
      title: 'Операции сборки',
      description:
        'На странице отображаются позиции выбранной сборочной операции: что нужно выполнить, сколько уже сделано и какие отметки о выполнении созданы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-OrderFilter"]'
    },
    content: {
      title: 'Фильтр по заказам',
      description:
        'Позволяет ограничить список позиций заказами покупателя или заказами склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-ParentFilter"]'
    },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрует операции по родительским изделиям или сборочным единицам, к которым относятся позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-StatusFilter"]'
    },
    content: {
      title: 'Статус',
      description:
        'Фильтр показывает позиции по состоянию операции: в расчете, в работе или все доступные записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationAssemble-Content-Table"]' },
    content: {
      title: 'Таблица операций',
      description:
        'Основной список сборочных позиций по выбранной операции с данными по изделию, количеству, нормам времени и отметкам выполнения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-Table-Search"]'
    },
    content: {
      title: 'Поиск',
      description:
        'Поиск по обозначению и наименованию изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Popover1"]'
    },
    content: {
      title: 'Действия по позиции',
      description:
        'Меню действий по строке: документы, заказы, примечание, принадлежность и связанные сведения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Createmark"]'
    },
    content: {
      title: 'Создать отметку',
      description:
        'Кнопка в строке создает отметку о выполнении операции для выбранной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Image"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Type"]'
    },
    content: {
      title: 'Тип',
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Articl"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Count"]'
    },
    content: {
      title: 'Заказано на складе',
      description: 'Заказанное кол-во на склад у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Status"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущее состояние выполнения сборочной операции по позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Maked"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'Кол-во выполненных отметок по текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Remainder"]'
    },
    content: {
      title: 'Осталось, шт',
      description: 'Недоделанное кол-во отметок по текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Timenorm"]'
    },
    content: {
      title: 'Норма времени',
      description:
        'Стандартная формула времени для текущей операции ТП сущности. Кол-во = "Заказано на складе".'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Pretime"]'
    },
    content: {
      title: 'Подготовительное время',
      description:
        '"Подготовительное время по текущей операции" * "Заказано на складе".'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Auxtime"]'
    },
    content: {
      title: 'Вспомогательное время',
      description:
        '"Вспомогательное время по текущей операции" * "Заказано на складе".'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Maintime"]'
    },
    content: {
      title: 'Основное время',
      description:
        '"Основное время по текущей операции" * "Заказано на складе".'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Popover2"]'
    },
    content: {
      title: 'Действия по отметке',
      description:
        'Меню действий по отметке выполнения: редактирование, примечание и связанные операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Marks"]'
    },
    content: {
      title: 'Отметка о выполнении',
      description:
        'Группа колонок с данными по созданным отметкам выполнения операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Dateexecution"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Countofcomplete"]'
    },
    content: {
      title: 'Кол-во сделано',
      description: 'Кол-во выполненных отметок по текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Executor"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'ФИО исполнителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-PrintColumnsButton"]'
    },
    content: {
      title: 'Столбцы для печати',
      description:
        'Открывает выбор колонок, которые будут включены в печатную форму таблицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-ExportExcelButton"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Кнопка предназначена для выгрузки списка операций в Excel, когда действие доступно.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-ShapeBidButton"]'
    },
    content: {
      title: 'Сформировать заявку',
      description:
        'Кнопка предназначена для формирования заявки по выбранным операциям, когда действие доступно.'
    }
  }
];
