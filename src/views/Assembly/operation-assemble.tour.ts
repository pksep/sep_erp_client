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
        'На странице отображаются позиции выбранной операции сборки: что нужно выполнить, сколько уже сделано и какие отметки о выполнении созданы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-OrderFilter"]'
    },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-ParentFilter"]'
    },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-StatusFilter"]'
    },
    content: {
      title: 'Фильтр по статусу',
      description:
        'Фильтр показывает позиции по состоянию операции: в очереди, выполняется или все доступные записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-Table-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationAssemble-Content-Table"]' },
    content: {
      title: 'Таблица операций',
      description:
        'Список позиций по выбранной операции с данными по сущности, количеству, нормам времени и отметкам выполнения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Popover1"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна Список заказов.'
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
      description: 'Создание отметки выполнения по операции.'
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
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Count"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Status"]'
    },
    content: {
      title: 'Статус',
      description: 'Статус выполнения операции по позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Maked"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'Количество единиц, выполненных по текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Remainder"]'
    },
    content: {
      title: 'Осталось, шт',
      description:
        'Количество единиц, которое осталось выполнить по текущей операции.'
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
        'стандартная формула расчета времени, где за время берем текущую операцию, а за кол-во "заказано на складе"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Pretime"]'
    },
    content: {
      title: 'Подготовительное время',
      description: 'Подготовительное время по текущей операции.'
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
        'Вспомогательное время текущей операции с учётом количества, которое требуется изготовить.'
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
        'Основное время текущей операции с учётом количества, которое требуется изготовить.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader-Popover2"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна Примечание.'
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
      description: 'Фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationAssemble-Content-Table-TableHeader2-Countofcomplete"]'
    },
    content: {
      title: 'Кол-во сделано',
      description:
        'Количество единиц в отдельной отметке за вычетом отгруженного количества.'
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
        'Открывает выбор столбцов для Excel. После подтверждения формируется файл по текущим фильтрам для всей выборки, включая строки, которые ещё не загружены в таблицу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationAssemble-Content-ShapeBidButton"]'
    },
    content: {
      title: 'Сформировать заявку',
      description: 'Формирование заявки пока недоступно: кнопка отключена.'
    }
  }
];
