import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплектация металлообработки
 * @type Страница
 */
export const complectMetallTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ComplectMetall-Main"]' },
    content: {
      title: 'Комплектация металлообработки',
      description:
        'На странице отображаются позиции, которые нужно укомплектовать для операций металлообработки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetall-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetall-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetall-Filter-Status-3"]'
    },
    content: {
      title: 'Фильтр по статусу',
      description:
        'Фильтр показывает позиции по состоянию операции: в очереди, выполняется или все доступные записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Filter-PoiskPoOboznacheniyuNaimenovaniyuIZagotovke-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению, наименованию и заготовке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetalloworkingTable-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна Список заказов, Принадлежность, Библиотека документов, Примечание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetalloworkingTable-Column-Element-3"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-SozdatOtmetku-4"]'
    },
    content: {
      title: 'Создать отметку',
      description: 'Создание отметки выполнения по операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-Izobrazhenie-5"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-Oboznachenie-6"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-Naimenovanie-7"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-ZakazanoNaSklade-8"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-ThOrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-po-pz" target="_blank" rel="noopener noreferrer">Количество</a>, заказанное по производственным заданиям.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-ThCalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-ThCalculatedCreateTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/backward-planning/required-readiness-date-detal-operation.html" target="_blank" rel="noopener noreferrer">Время</a>, к которому позиция должна быть готова для выполнения следующей операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-ThCalculateNeedsTime"]'
    },
    content: {
      title: 'Расчетная дата изготовления',
      description:
        'Расчетная дата берется из самого крайнего ПЗ этой сущности, самой последней операции из поля дата плановой готовности на операцию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-ThProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-ParametryZagotovki-10"]'
    },
    content: {
      title: 'Параметры заготовки',
      description: 'Параметры заготовки для текущей позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-Zagotovka-11"]'
    },
    content: {
      title: 'Заготовка',
      description: 'Наименование заготовки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-PredyduschayaOperaciya-12"]'
    },
    content: {
      title: 'Предыдущая операция',
      description: 'Предыдущая операция для текущей позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetalloworkingTable-PrevOperationCell"]'
    },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «часы / минуты», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetalloworkingTable-Column-Status-13"]'
    },
    content: {
      title: 'Статус',
      description: 'Статус выполнения операции по позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-SdelanoSht-14"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'Количество выполненных отметок по текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-OstalosSht-15"]'
    },
    content: {
      title: 'Осталось, шт',
      description: 'Осталось сделать отметок по текущей операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-NormaVremeniChMin-16"]'
    },
    content: {
      title: 'Норма времени ч/мин',
      description:
        'стандартная формула расчета времени, где за время берем текущую операцию, а за кол-во "заказано на складе"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-DataIspolneniya-17"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-Ispolnitel-18"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'ФИО исполнителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-OtrabotanoChMin-19"]'
    },
    content: {
      title: 'Отработано ч/мин',
      description:
        'сумма времен, считающихся по стандартной формуле расчета времени, где за время берем текущую операцию, а за кол-во кол-во по отметке'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectMetalloworkingTable-Column-SleduschayaOperaciya-20"]'
    },
    content: {
      title: 'Следующая операция',
      description: 'Информация о следующей операции технологического процесса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetalloworkingTable-NextOperationCell"]'
    },
    content: {
      title: 'Ячейка операции',
      description:
        'Слева вверху — время операции в формате «часы / минуты», справа — сделано / требуется. Название открывает подробности операции, дата под ним — расчётная дата изготовления.<br><br>Внизу просрочки: «Гот.» — готовности начала работ, «Расч.» — расчётного начала работ, «Изг.» — изготовления. Значения указаны в рабочих часах: зелёный цвет означает запас времени или соблюдение срока, красный — опоздание.<br><br>Значок материала с плюсом или крестиком показывает обеспеченность материалом. Значки часов предупреждают о нарушении сроков или отсутствии основного времени.<br><br>Рамка ячейки: жёлтая — работа не начата, голубая — выполнена частично, зелёная — завершена. Наведите указатель, чтобы раскрыть карточку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialInformation-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialInformation-Field-Otsutstvuet-1"]'
    },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialInformation-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetall-Button-StolbcyDlyaPechati-1"]'
    },
    content: {
      title: 'Столбцы для печати',
      description:
        'Открывает выбор колонок, которые будут включены в печатную форму таблицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetall-Button-EksportVExcel-2"]'
    },
    content: {
      title: 'Экспорт в EXCEL',
      description:
        'Кнопка предназначена для выгрузки списка операций в Excel, когда действие доступно.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectMetall-Button-SformirovatZayavku-3"]'
    },
    content: {
      title: 'Сформировать заявку',
      description:
        'Кнопка предназначена для формирования заявки по выбранным операциям, когда действие доступно.'
    }
  }
];
