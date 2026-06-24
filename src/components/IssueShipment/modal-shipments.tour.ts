import { TourStep } from '@/stores/onboarding';

/**
 * @title Детальная информация по заказу на отгрузку
 * @type Modal
 */
export const modalShipmentsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Modal"]' },
    content: {
      title: 'Заказ на отгрузку',
      description:
        'Модальное окно показывает детальную информацию по заказу на отгрузку, связанному изделию, покупателю, комплектации и документам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Title"]' },
    content: {
      title: 'Номер заказа',
      description: 'Идентификатор заказа на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Warning"]' },
    content: {
      title: 'Внимание по изделию',
      description:
        'Иконка появляется, если у изделия есть предупреждение или важное примечание.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Header"]' },
    content: {
      title: 'Параметры заказа',
      description:
        'Блок содержит заказанное количество изделия, статус заказа, дату заказа, дату плановой отгрузки и дату фактической отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Complect"]' },
    content: {
      title: 'Комплектация',
      description:
        'Раздел показывает состав изделия и готовность компонентов. Для заказа используется артикул изделия как внешнее обозначение для покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-Complect-FullSpecification"]'
    },
    content: {
      title: 'Полная спецификация',
      description:
        'Открывает полную спецификацию изделия со всеми связанными сборочными единицами, деталями, покупными деталями и материалами.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-Complect-SpecificationTable"]'
    },
    content: {
      title: 'Таблица комплектации',
      description:
        'Таблица показывает потребность компонентов для заказа: обозначение, наименование, единицу измерения и количество с учетом заказанного количества изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Files"]' },
    content: {
      title: 'Медиа файлы',
      description: 'Документы и файлы, прикрепленные к заказу на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Product"]' },
    content: {
      title: 'Изделие',
      description:
        'Наименование изделия из заказа. Для изделия также может использоваться артикул - уникальное обозначение для внешнего покупателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Company"]' },
    content: {
      title: 'Покупатель',
      description:
        'Контрагент, для которого оформлен заказ на отгрузку изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Base"]' },
    content: {
      title: 'Основание',
      description:
        'Документ-основание заказа. При наличии файла по нему можно открыть прикрепленный документ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Manager"]' },
    content: {
      title: 'Менеджер',
      description: 'Ответственный менеджер, связанный с заказом на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Description"]' },
    content: {
      title: 'Примечание',
      description: 'Комментарий или дополнительная информация по заказу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-History"]' },
    content: {
      title: 'История изменений',
      description:
        'Открывает журнал действий по заказу на отгрузку и показывает, какие изменения были внесены.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-PositionsBlock"]' },
    content: {
      title: 'Позиции по счету',
      description: 'Остальные позиции по заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Search"]'
    },
    content: {
      title: 'Поиск',
      description:
        'Поиск по позициям таблицы: номеру заказа, артикулу или наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Check"]'
    },
    content: {
      title: 'Действия',
      description:
        'Колонка действий по позиции заказа: комплектация, примечание и накладная на комплектацию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер позиции в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Order"]'
    },
    content: {
      title: 'Заказ',
      description: 'Номер связанного заказа на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Name"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия в позиции заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-QuanityPies"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Заказанное количество изделия по позиции заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description:
        'Количество дней между датой заказа и датой плановой отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description:
        'Сколько дней осталось до даты плановой отгрузки. Отрицательное значение означает просрочку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Main"]'
    },
    content: {
      title: 'Основание',
      description: 'Документ-основание позиции заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Buyer"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Контрагент, для которого оформлена позиция заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-ChildrensTable-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description:
        'Показывает готовность комплектации изделия по связанным компонентам.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-Status"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущий статус позиции заказа на отгрузку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-ChildrensTable-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства или готовности сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-ChildrensTable-DatePlannedLoad"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задаче на отгрузку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-ChildrensTable-DateFactShipments"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Дата, когда позиция была фактически отгружена.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-AddSelected"]' },
    content: {
      title: 'Добавить',
      description:
        'Добавляет выбранные позиции заказа в список позиций, которые будут оформлены к отгрузке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedShipmentsTitle"]'
    },
    content: {
      title: 'Выбранные на отгрузку',
      description:
        'Заголовок таблицы позиций, выбранных для оформления фактической отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-Search"]'
    },
    content: {
      title: 'Поиск',
      description:
        'Поиск по выбранным позициям: номеру заказа, артикулу или наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-Check"]'
    },
    content: {
      title: 'Действия',
      description:
        'Колонка действий по выбранной позиции заказа: комплектация, примечание и накладная на комплектацию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-Order"]'
    },
    content: {
      title: 'Заказ',
      description: 'Номер заказа на отгрузку для выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description:
        'Уникальное обозначение выбранного изделия для внешнего покупателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-SelectedTable-Name"]' },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование выбранного изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-QuanityPies"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Количество выбранного изделия по заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description:
        'Количество дней между датой заказа и датой плановой отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description:
        'Сколько дней осталось до плановой отгрузки выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-SelectedTable-Main"]' },
    content: {
      title: 'Основание',
      description: 'Документ-основание выбранной позиции заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-Buyer"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Покупатель выбранной позиции заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-SelectedTable-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description:
        'Готовность комплектации выбранной позиции перед оформлением отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-Status"]'
    },
    content: {
      title: 'Статус',
      description: 'Статус выбранной позиции заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-SelectedTable-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата готовности выбранной позиции для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-DatePlannedLoad"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Плановая дата отгрузки выбранной позиции заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipments-SelectedTable-DateFactShipments"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Фактическая дата отгрузки выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает модальное окно без оформления отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Ship"]' },
    content: {
      title: 'Отгрузить',
      description: 'Открывает оформление отгрузки для выбранных позиций заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-PrintSelected"]' },
    content: {
      title: 'Печать с выбранными',
      description:
        'Формирует печатную форму только по позициям, выбранным на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Формирует печатную форму по текущему заказу и связанным позициям.'
    }
  }
];
