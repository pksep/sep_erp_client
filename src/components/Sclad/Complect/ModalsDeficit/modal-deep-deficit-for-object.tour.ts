import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для модального окна полного дефицита
 * @type Modal
 */
export const modalDeepDeficitForObjectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalDeepDeficitForObject-Main"]' },
    content: {
      title: 'Полный дефицит на комплектацию',
      description:
        'Модальное окно показывает полный дефицит по сущности, заказам и всей комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-ObjectImageColumn"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ObjectDesignationColumn"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-ObjectNameColumn"]'
    },
    content: {
      title: 'Наименование сущности',
      description:
        'Название сущности. Нажмите на значение, чтобы открыть модальное окно с информацией по сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ObjectDateShipmentColumn"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description:
        'Ближайшая <a class="link" href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#date-shipment" target="_blank">плановая дата отгрузки</a> по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ObjectRequiredKitsColumn"]'
    },
    content: {
      title: 'Необходимое количество наборов',
      description: 'Сколько наборов требуется по сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-OrdersNumberOrderColumn"]'
    },
    content: {
      title: 'Номер заказа',
      description: 'Номер заказа покупателя или склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-OrdersPlannedShipmentDateColumn"]'
    },
    content: {
      title: 'Дата плановой отгрузки заказа',
      description:
        'Ближайшая <a class="link" href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#date-shipment" target="_blank">плановая дата отгрузки</a> по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-OrdersCustomerColumn"]'
    },
    content: {
      title: 'Заказчик',
      description: 'Компания-покупатель или склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-OrdersQuantityColumn"]'
    },
    content: {
      title: 'Количество по заказу',
      description: 'Заказанное кол-во по ЗП и по ЗС.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-StockOrdersLabel"]'
    },
    content: {
      title: 'Заказы склада',
      description: 'Внутренние складские заказы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationCheckboxColumn"]'
    },
    content: {
      title: 'Фильтр по выбору позиций',
      description:
        'Колонка выбора позволяет отметить строки для печати комплектации и экспорта выбранных позиций в Excel.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationPopoverColumn"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модального окна: производственный путь.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationBelongingColumns"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationBelongingDesignationColumn"]'
    },
    content: {
      title: 'Обозначение принадлежности',
      description: 'Обозначение родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationBelongingNameColumn"]'
    },
    content: {
      title: 'Наименование принадлежности',
      description:
        'Название родительской сущности. Нажмите на значение, чтобы открыть модальное окно родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationDesignationColumn"]'
    },
    content: {
      title: 'Обозначение ',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationNameColumn"]'
    },
    content: {
      title: 'Наименование сущности',
      description:
        'Наименование сущности. Нажмите на значение, чтобы открыть модальное окно по выбранной сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationEIColumn"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationCountPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во на ед.',
      description: 'Кол-во данной сущности в спецификации текущего родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationDemandColumn"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationDeficitByComplectationColumn"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationCompletedByParentColumn"]'
    },
    content: {
      title: 'Собрано наборов родителя',
      description: 'Сколько наборов уже собрано у родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationTotalDemandColumn"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationTotalDeficitColumn"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationOnStorageColumns"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationFreeCountColumn"]'
    },
    content: {
      title: 'Свободное количество',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationCountColumn"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationInKitsColumn"]'
    },
    content: {
      title: 'В наборах',
      description:
        'Сколько единиц уже входит в скомплектованные наборы родителей. Нажмите на значение, чтобы открыть модальное окно наборов по родителям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationPlaceColumn"]'
    },
    content: {
      title: 'Место',
      description: 'Место хранения сущности на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationStatusColumn"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationOrderOnProductionColumn"]'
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
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationReadinessColumn"]'
    },
    content: {
      title: 'Процент готовности',
      description: '(число сделанных отметок / "Заказано на складе") * 100%'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-RefreshButton"]'
    },
    content: {
      title: 'Обновить',
      description: 'Перезагружает данные полного дефицита.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationSelectionFilter"]'
    },
    content: {
      title: 'Печать комплектации',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationExcelExport"]'
    },
    content: {
      title: 'Экспорт выбранных позиций',
      description:
        'Открывает выбор столбцов для экспорта только отмеченных позиций комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-PrintPageButton"]'
    },
    content: {
      title: 'Печать страницы',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-PageExcelExport"]'
    },
    content: {
      title: 'Экспорт всего окна',
      description:
        'Открывает выбор столбцов для всех таблиц полного дефицита, независимо от выделенных позиций.'
    }
  }
];
