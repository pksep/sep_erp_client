import { TourStep } from '@/stores/onboarding';
import { DOCUMENTATION_URL } from '@/utils/constants/env';

/**
 * @title Список заказов
 * @type Modal
 */

export const modalShipmentsToIzedTour: TourStep[] = [
  // 1. Модалка целиком
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-RightMenu-Modal"]'
    },
    content: {
      title: 'Список заказов',
      description:
        'Модальное окно показывает заказы покупателей, заказы склада и производственные задания, связанные с выбранной сущностью. Используйте его для оценки потребности, остатков и текущего статуса выполнения.'
    }
  },
  // ============ ИНФОРМАЦИЯ О ПОЗИЦИИ ============

  // 2. Наименование
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Type-Name"]' },
    content: {
      title: 'Для сущности',
      description:
        'Наименование сущности, для которой открыт список заказов. Рядом кнопка копирования — нажмите, чтобы скопировать наименование в буфер обмена.'
    }
  },
  // 3. Обозначение
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  // 4. Потребность по заказам склада
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Info-Demand"]' },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Потребность по ЗС родителей запущенных в производство. Нажмите на значение, чтобы открыть модальное окно с детализацией потребности.'
    }
  },
  // 5. Количество на складе
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-QuantityInStock"]'
    },
    content: {
      title: 'Количество на складе',
      description: 'Количество  на складе.'
    }
  },
  // 6. В наборах
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-QuantityInKit"]'
    },
    content: {
      title: 'В наборах',
      description: 'Количество сущности, уже входящее в наборы.'
    }
  },
  // 7. Свободное кол-во
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-FreeQuantity"]'
    },
    content: {
      title: 'Свободное кол-во',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },

  // ============ ЗАКАЗЫ ПОКУПАТЕЛЕЙ ============

  // 8. Заголовок секции
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Title-Block"]' },
    content: {
      title: 'Заказы покупателей',
      description:
        'Раздел содержит все заказы от внешних покупателей, в которых фигурирует данная сущность. Кликните по строке любого заказа, чтобы открыть его карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Thead-Number"]' },
    content: {
      title: '№',
      description:
        'Порядковый номер строки. Значок рядом с номером раскрывает дочерние строки, если они есть.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Thead-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Thead-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности. Клик по ячейке открывает краткую информацию сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Thead-Image"]' },
    content: {
      title: 'Фото',
      description: 'Изображение сущности.'
    }
  },
  // 9. Столбец «№ Заказа» (покупатели)
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Thead-Order"]' },
    content: {
      title: '№ Заказа',
      description:
        'Номер заказа покупателя. Формат: «№ ГГ-НННН /П от ДД.ММ.ГГГГ», где ГГ — год, НННН — порядковый номер, П — позиция заказа. Например: «№ 26-4397 /0 от 22.01.2026».'
    }
  },
  // 10. Столбец «Дата заказа»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Thead-DateOrder"]'
    },
    content: {
      title: 'Дата заказа',
      description:
        'Дата оформления заказа покупателем. Определяет хронологию и приоритетность обработки.'
    }
  },

  // 11. Столбец «Дата плановой отгрузки»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Thead-DatePlanShipping"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: `Ближайшая <a class="link" href="${DOCUMENTATION_URL}/erp_docs/guide/formulas/0001-formulas.html#date-shipment" target="_blank">плановая дата отгрузки</a> по задачам на отгрузку.`
    }
  },
  // 12. Столбец «Дата плановой готовности склада»
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Thead-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Thead-CalculatedCreateTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Требуемая дата для открытой сущности на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  // 13. Столбец «Кол-во на заказ»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Thead-ColvoOrder"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description:
        'Сколько единиц данной сущности необходимо для конкретного заказа покупателя для открытой сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Thead-Demand"]' },
    content: {
      title: 'Потребность на заказ',
      description: 'Потребность по заказам поставщика для открытой сущности.'
    }
  },
  // 14. Столбец «Дефицит на заказ»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Thead-DeficitOrder"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Разница между необходимым и доступным количеством для открытой сущности. 0 — дефицита нет . Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  },
  // 15. Итого по заказам покупателей
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-TotalLabel"]' },
    content: {
      title: 'Всего',
      description: 'Суммарное количество сущности по всем заказам покупателей.'
    }
  },

  // ============ ЗАКАЗЫ СКЛАДА РОДИТЕЛЕЙ ============
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TitleParentSclad-Orders"]'
    },
    content: {
      title: 'Заказы склада родителей',
      description:
        'Раздел показывает заказы склада родительских сущностей. Клик по строке открывает карточку соответствующего заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-NumberRow"]'
    },
    content: {
      title: '№',
      description:
        'Порядковый номер строки. Значок рядом с номером раскрывает дочерние складские заказы, если они есть.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-ParentDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-ParentName"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Image"]'
    },
    content: {
      title: 'Фото',
      description:
        'Изображение родительской сущности для визуальной проверки позиции в заказе склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Number"]'
    },
    content: {
      title: '№ Заказа',
      description:
        'Номер внутреннего заказа склада родительской сущности. Помогает быстро перейти к нужному заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Date"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата создания заказа родителя на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Warehouse"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-RequiredTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Colvo"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Необходимое количество сущностей на заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Demand"]'
    },
    content: {
      title: 'Потребность на заказ',
      description:
        'Общая потребность в текущей сущности для выполнения заказа склада родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Capitalized"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description:
        'Сколько единиц уже изготовлено и принято на склад по данному заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Deficit"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ParentScladTotalLabel1"]'
    },
    content: {
      title: 'Всего по заказам',
      description:
        'Суммарное количество позиции по всем заказам склада родителей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ParentScladTotal-Label2"]'
    },
    content: {
      title: 'Осталось сделать',
      description:
        'Оставшееся количество, которое требуется изготовить по заказам склада родителей.'
    }
  },

  // ============ ЗАКАЗЫ СКЛАДА ============

  // 15. Секция «Заказы склада»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TitleSclad-Orders"]'
    },
    content: {
      title: 'Заказы склада',
      description:
        'Внутренние заказы на производство или закупку. Создаются для пополнения складского запаса данной сущности. Кликните по строке, чтобы открыть карточку заказа.'
    }
  },
  // 16. Столбец «№ Заказа» (склад)
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Number"]'
    },
    content: {
      title: '№ Заказа',
      description:
        'Номер внутреннего заказа на склад. Формат: «ГГ-НННН» (например, «26-7676»).'
    }
  },
  // 17. Столбец «Дата заказа» (склад)
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Date"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата создания заказа на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-RequiredTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  // 18. Столбец «Дата плановой готовности склада»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-warehouse"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  // 19. Столбец «Кол-во на заказ» (склад)
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Colvo"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Необходимое количество сущностей на заказ.'
    }
  },
  // 20. Столбец «Оприходовано по заказу»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Capitalized"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Сколько единиц уже изготовлено и принято на склад по данному заказу.'
    }
  },

  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-deficit"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description:
        'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  },
  // 21. Всего по заказам
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ScladTotalLabel1"]'
    },
    content: {
      title: 'Всего по заказам',
      description: 'Заказано на складе.'
    }
  },
  // 22. Осталось сделать
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ScladTotal-Label2"]'
    },
    content: {
      title: 'Осталось сделать',
      description: 'Оставшееся количество, необходимое сделать по ЗС.'
    }
  },

  // ============ ПРОИЗВОДСТВЕННЫЕ ЗАДАНИЯ ============

  // 23. Секция «Производственные задания»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Title"]'
    },
    content: {
      title: 'Производственные задания',
      description:
        'Список действующих производственных заданий (ПЗ) на изготовление данной сущности. Кликните по строке, чтобы открыть карточку ПЗ.'
    }
  },
  // 24. Столбец «№ Заказа» (ПЗ)
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Number"]'
    },
    content: {
      title: '№ Заказа',
      description:
        'Номер производственного задания. Используется для отслеживания на производстве.'
    }
  },
  // 25. Столбец «Дата создания» (ПЗ)
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Date"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-RequiredTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию, самой последней операции.'
    }
  },
  // 26. Столбец «Кол-во на заказ» (ПЗ)
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Colvo"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description:
        'Сколько единиц данной сущности необходимо изготовить по этому производственному заданию.'
    }
  },
  // 27. Столбец «Сделано в ПЗ»
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Capitalized"]'
    },
    content: {
      title: 'Сделано в ПЗ',
      description:
        'Сколько единиц уже изготовлено по данному производственному заданию. Позволяет отслеживать прогресс выполнения.'
    }
  }
];
