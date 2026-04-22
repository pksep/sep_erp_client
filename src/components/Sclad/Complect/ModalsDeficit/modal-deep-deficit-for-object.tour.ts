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
        'Модальное окно показывает полный дефицит по объекту, заказам и всей комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-ObjectImageColumn"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью изделия или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ObjectDesignationColumn"]'
    },
    content: {
      title: 'Обозначение объекта',
      description: 'Конструкторское обозначение объекта.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-ObjectNameColumn"]'
    },
    content: {
      title: 'Наименование объекта',
      description:
        'Название изделия или сборочной единицы. Нажмите на значение, чтобы открыть модальное окно с информацией по объекту.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ObjectDateShipmentColumn"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Плановая дата отгрузки объекта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ObjectRequiredKitsColumn"]'
    },
    content: {
      title: 'Необходимое количество наборов',
      description: 'Сколько наборов требуется по объекту.'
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
      description: 'Плановая дата отгрузки по заказу покупателя.'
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
      description: 'Количество позиций в заказе.'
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
        'Колонка выбора позволяет отметить строки, которые попадут в печать комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationPopoverColumn"]'
    },
    content: {
      title: 'Действия по позиции',
      description: 'Служебная колонка с быстрыми действиями по позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationBelongingDesignationColumn"]'
    },
    content: {
      title: 'Обозначение принадлежности',
      description: 'Обозначение родительской позиции.'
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
        'Название родительской позиции. Нажмите на значение, чтобы открыть модальное окно родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationDesignationColumn"]'
    },
    content: {
      title: 'Обозначение позиции',
      description: 'Конструкторское обозначение строки комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationNameColumn"]'
    },
    content: {
      title: 'Наименование позиции',
      description:
        'Название сборки, детали или материала. Нажмите на значение, чтобы открыть модальное окно по выбранной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationEIColumn"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationCountPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во на ед.',
      description: 'Норма расхода позиции на одну единицу объекта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationDemandColumn"]'
    },
    content: {
      title: 'Потребность',
      description: 'Количество позиции, требуемое по объекту.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationDeficitByComplectationColumn"]'
    },
    content: {
      title: 'Дефицит по комплектации',
      description: 'Нехватка позиции только в рамках этой комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationCompletedByParentColumn"]'
    },
    content: {
      title: 'Собрано наборов родителя',
      description: 'Количество собранных наборов по родительской позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationTotalDemandColumn"]'
    },
    content: {
      title: 'Общая потребность на склад',
      description:
        'Суммарная потребность позиции с учетом складского спроса. Нажмите на значение, чтобы открыть модальное окно с детализацией потребности по складу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationTotalDeficitColumn"]'
    },
    content: {
      title: 'Общий дефицит',
      description: 'Итоговая нехватка позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationFreeCountColumn"]'
    },
    content: {
      title: 'Свободное количество',
      description: 'Доступный остаток без учета резервов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationCountColumn"]'
    },
    content: {
      title: 'Количество',
      description:
        'Общее количество позиции на складе. Нажмите на значение, чтобы открыть страницу ревизии в новой вкладке.'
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
        'Количество позиции, уже входящее в наборы. Нажмите на значение, чтобы открыть модальное окно наборов по родителям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationPlaceColumn"]'
    },
    content: {
      title: 'Место',
      description: 'Место хранения позиции на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationStatusColumn"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущее состояние обеспечения позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationOrderOnProductionColumn"]'
    },
    content: {
      title: 'Заказано на производство',
      description: 'Количество позиции, уже заказанное в производство.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeepDeficitForObject-ComplectationReadinessColumn"]'
    },
    content: {
      title: 'Процент готовности',
      description: 'Текущий процент готовности позиции.'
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
      description: 'Печатает только выбранные в таблице позиции комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeepDeficitForObject-PrintPageButton"]'
    },
    content: {
      title: 'Печать страницы',
      description: 'Печатает все содержимое модального окна.'
    }
  }
];
