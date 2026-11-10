import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для модального окна краткого дефицита
 * @type Modal
 */
export const modalDeficitForObjectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalDeficitForObject-Main"]' },
    content: {
      title: 'Краткий дефицит на комплектацию',
      description:
        'Модальное окно показывает краткий дефицит по сущности и составу его комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-FullDeficitButton"]'
    },
    content: {
      title: 'Сформировать полный дефицит',
      description:
        'Открывает расширенное окно просмотра полного дефицита по сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectImageColumn"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectDesignationColumn"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectNameColumn"]'
    },
    content: {
      title: 'Наименование сущности',
      description:
        'Название сущности открывает информацию по ней. Иконка операций и их количество открывают производственный путь.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectDateShipmentColumn"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description:
        'Ближайшая <a class="link" href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#date-shipment" target="_blank">плановая дата отгрузки</a> по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectOrderedColumn"]'
    },
    content: {
      title: 'Заказано',
      description:
        '<a class="link" href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#ordered" target="_blank">Заказанное</a> кол-во на склад у производства.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ObjectCompletedKitsColumn"]'
    },
    content: {
      title: 'Собрано наборов',
      description:
        'Cумма собранных наборов для сущности. Нажмите на значение, чтобы открыть страницу набора в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectRequiredKitsColumn"]'
    },
    content: {
      title: 'Необходимое количество наборов',
      description:
        'Сколько наборов еще требуется собрать.</br> "Заказано" - "Собрано наборов"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationBelongingColumns"]'
    },
    content: {
      title: 'Принадлежность',
      description:
        'Группа колонок показывает родительскую позицию, к которой относится строка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationBelongingDesignationColumn"]'
    },
    content: {
      title: 'Обозначение принадлежности',
      description: 'Обозначение родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationBelongingNameColumn"]'
    },
    content: {
      title: 'Наименование принадлежности',
      description:
        'Название родительской сущности открывает её карточку. Иконка операций и их количество открывают производственный путь родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationDesignationColumn"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationNameColumn"]'
    },
    content: {
      title: 'Наименование сущности',
      description:
        'Название сущности открывает её карточку. У сборок и деталей иконка операций и их количество открывают производственный путь.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationEIColumn"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationCountPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во на ед.',
      description: 'Кол-во данной сущности в спецификации текущего родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationDemandColumn"]'
    },
    content: {
      title: 'Потребность',
      description:
        'Сколько единиц сущности требуется по текущему сущности. </br> "Кол-во на ед." * "Необходимое кол-во наборов"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationDeficitByComplectationColumn"]'
    },
    content: {
      title: 'Дефицит по комплектации',
      description:
        'Нехватка сущности именно для текущей комплектации. </br> "Потребность" - "Свободное кол-во"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationCompletedByParentColumn"]'
    },
    content: {
      title: 'Собрано наборов родителя',
      description: 'Сколько наборов уже собрано у родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationTotalDemandColumn"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Потребность по ЗС родителей запущенных в производство. Нажмите на значение, чтобы открыть модальное окно с детализацией потребности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationTotalDeficitColumn"]'
    },
    content: {
      title: 'Общий дефицит',
      description:
        '"Кол-во на складе" - "Минимальный остаток" + "Потребность по ЗС"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationOnStorageColumns"]'
    },
    content: {
      title: 'На складе',
      description:
        'Группа столбцов со свободным и общим количеством, количеством в наборах и местом хранения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationFreeCountColumn"]'
    },
    content: {
      title: 'Свободное количество',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationCountColumn"]'
    },
    content: {
      title: 'Количество на складе',
      description:
        'Количество  на складе. Нажмите на значение, чтобы открыть страницу ревизии в новой вкладке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationInKitsColumn"]'
    },
    content: {
      title: 'В наборах',
      description:
        'Сколько единиц уже входит в скомплектованные наборы родителей. Нажмите на значение, чтобы открыть модальное окно наборов по родителям.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationPlaceColumn"]'
    },
    content: {
      title: 'Место',
      description: 'Место хранения сущности на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationStatusColumn"]'
    },
    content: {
      title: 'Статус',
      description:
        'Показывает обеспеченность дефицита заказами: "Заказано" — дефицит покрыт, "Не заказано" — заказано недостаточно.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationOrderOnProductionColumn"]'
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
        '[data-tour-id="ModalDeficitForObject-ComplectationReadinessColumn"]'
    },
    content: {
      title: 'Процент готовности',
      description:
        ' Свободный остаток / потребность для необходимого количества наборов × 100%, не более 100%.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-CloseButton"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрывает окно краткого дефицита.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-RefreshButton"]'
    },
    content: {
      title: 'Обновить',
      description: 'Перезагружает данные дефицита и комплектации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalDeficitForObject-PrintButton"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: 'Открывает выбор столбцов для экспорта таблиц дефицита.'
    }
  }
];
