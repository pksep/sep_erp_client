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
        'Модальное окно показывает краткий дефицит по изделию и составу его комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-FullDeficitButton"]'
    },
    content: {
      title: 'Сформировать полный дефицит',
      description:
        'Открывает расширенный сценарий просмотра полного дефицита по объекту.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectImageColumn"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью изделия или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectDesignationColumn"]'
    },
    content: {
      title: 'Обозначение изделия',
      description: 'Конструкторское обозначение текущего объекта.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectNameColumn"]'
    },
    content: {
      title: 'Наименование изделия',
      description:
        'Название изделия или сборочной единицы. Нажмите на значение, чтобы открыть модальное окно с информацией по объекту.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectDateShipmentColumn"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Плановая дата отгрузки объекта.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectOrderedColumn"]'
    },
    content: {
      title: 'Заказано',
      description: 'Количество, заказанное к изготовлению или поставке.'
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
        'Количество уже собранных наборов по объекту. Нажмите на значение, чтобы открыть страницу набора в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ObjectRequiredKitsColumn"]'
    },
    content: {
      title: 'Необходимое количество наборов',
      description: 'Сколько наборов еще требуется собрать.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationPopoverColumn"]'
    },
    content: {
      title: 'Действия по позиции',
      description:
        'Служебная колонка с быстрым доступом к операциям и связанным действиям.'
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
      description: 'Обозначение родительской позиции.'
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
        'Название родительской позиции. Нажмите на значение, чтобы открыть модальное окно родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationDesignationColumn"]'
    },
    content: {
      title: 'Обозначение позиции',
      description: 'Конструкторское обозначение строки комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationNameColumn"]'
    },
    content: {
      title: 'Наименование позиции',
      description:
        'Название детали, сборки или материала. Нажмите на значение, чтобы открыть модальное окно по выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationEIColumn"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationCountPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во на ед.',
      description: 'Норма расхода позиции на одну единицу объекта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationDemandColumn"]'
    },
    content: {
      title: 'Потребность',
      description: 'Сколько единиц позиции требуется по текущему объекту.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationDeficitByComplectationColumn"]'
    },
    content: {
      title: 'Дефицит по комплектации',
      description: 'Нехватка позиции именно для текущей комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationCompletedByParentColumn"]'
    },
    content: {
      title: 'Собрано наборов родителя',
      description: 'Сколько наборов уже собрано у родительской позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationTotalDemandColumn"]'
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
        '[data-tour-id="ModalDeficitForObject-ComplectationTotalDeficitColumn"]'
    },
    content: {
      title: 'Общий дефицит',
      description: 'Итоговая нехватка позиции по всем источникам спроса.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationFreeCountColumn"]'
    },
    content: {
      title: 'Свободное количество',
      description: 'Доступный остаток без учета резервов и наборов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationCountColumn"]'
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
        '[data-tour-id="ModalDeficitForObject-ComplectationInKitsColumn"]'
    },
    content: {
      title: 'В наборах',
      description:
        'Сколько единиц уже входит в собранные наборы. Нажмите на значение, чтобы открыть модальное окно наборов по родителям.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDeficitForObject-ComplectationPlaceColumn"]'
    },
    content: {
      title: 'Место',
      description: 'Место хранения позиции на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationStatusColumn"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущее состояние обеспечения позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationOrderOnProductionColumn"]'
    },
    content: {
      title: 'Заказано на производство',
      description: 'Количество, уже запущенное в производство.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalDeficitForObject-ComplectationReadinessColumn"]'
    },
    content: {
      title: 'Процент готовности',
      description: 'Текущий процент готовности позиции.'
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
      description: 'Печатает текущее содержимое модального окна.'
    }
  }
];
