import { TourStep } from '@/stores/onboarding';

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
      description:
        'Конструкторское обозначение сущности (например, 111.01-02.01.01). Используется для однозначной идентификации в документации и системе.'
    }
  },
  // 4. Потребность по заказам склада
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Info-Demand"]' },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Общее количество данной сущности, необходимое для выполнения всех заказов на склад. Значение кликабельно — нажмите, чтобы увидеть детализацию потребности.'
    }
  },
  // 5. Количество на складе
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-QuantityInStock"]'
    },
    content: {
      title: 'Количество на складе',
      description:
        'Текущий остаток данной сущности на складе. Показывает общее количество, включая зарезервированные единицы.'
    }
  },
  // 6. В наборах
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-QuantityInKit"]'
    },
    content: {
      title: 'В наборах',
      description:
        'Количество единиц, которые уже включены в скомплектованные наборы. Эти единицы зарезервированы и не могут быть использованы для других заказов.'
    }
  },
  // 7. Свободное кол-во
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-FreeQuantity"]'
    },
    content: {
      title: 'Свободное кол-во',
      description:
        'Фактически доступное количество на складе = «Количество на складе» минус «В наборах». Если значение 0 или отрицательное — свободного остатка нет.'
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
  // 9. Столбец «№ Заказа» (покупатели)
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Thead-Order"]' },
    content: {
      title: '№ Заказа',
      description:
        'Номер заказа покупателя. Формат: «№ ГГ-НННН /Р от ДД.ММ.ГГГГ», где ГГ — год, НННН — порядковый номер, Р — ревизия. Например: «№ 26-4397 /0 от 22.01.2026».'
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
      description:
        'Запланированная дата отправки готовой продукции покупателю. Учитывается при планировании производства и логистики.'
    }
  },
  // 12. Столбец «Кол-во на заказ»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Thead-ColvoOrder"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description:
        'Сколько единиц данной сущности необходимо для конкретного заказа покупателя.'
    }
  },
  // 13. Столбец «Дефицит на заказ»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Thead-DeficitOrder"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  },
  // 14. Итого по заказам покупателей
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-TotalLabel"]' },
    content: {
      title: 'Всего',
      description: 'Суммарное количество сущности по всем заказам покупателей.'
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
  // 18. Столбец «Дата плановой готовности склада»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-warehouse"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Плановая дата, к которой заказ на склад должен быть готов к оприходованию. Помогает оценить ожидаемое пополнение остатка и сроки закрытия потребности.'
    }
  },
  // 19. Столбец «Кол-во на заказ» (склад)
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Colvo"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Сколько единиц данной сущности заказано на склад.'
    }
  },
  // 20. Столбец «Оприходовано по заказу»
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Capitalized"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description:
        'Сколько единиц уже изготовлено и принято на склад по данному заказу.'
    }
  },
  // 21. Всего по заказам
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ScladTotalLabel1"]'
    },
    content: {
      title: 'Всего по заказам',
      description: 'Суммарное количество сущности по всем заказам на склад.'
    }
  },
  // 22. Осталось сделать
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ScladTotal-Label2"]'
    },
    content: {
      title: 'Осталось сделать',
      description:
        'Сколько единиц ещё нужно произвести — разница между заказанным и оприходованным количеством.'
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
