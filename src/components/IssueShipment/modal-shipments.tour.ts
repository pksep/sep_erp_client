import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отгрузки
 * @type Modal
 */
export const modalShipmentsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Main"]' },
    content: {
      title: 'Заказ',
      description:
        'В карточке заказа покупателя показаны сроки, состав комплекта, связанные позиции и документы. На складе в карточке также выбирают позиции для отгрузки.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-OrderNumber"]' },
    content: {
      title: 'Номер заказа',
      description: 'Номер заказа покупателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ShipmentsHeader-Quantity"]' },
    content: {
      title: 'Количество',
      description: tourActionDescriptions.customerOrderRemainingQuantity
    }
  },
  {
    attachTo: { element: '[data-tour-id="ShipmentsHeader-OrderStatus"]' },
    content: {
      title: 'Статус заказа',
      description: tourActionDescriptions.shipmentTaskStatus
    }
  },
  {
    attachTo: { element: '[data-tour-id="ShipmentsHeader-OrderDate"]' },
    content: {
      title: 'Дата заказа',
      description: 'Дата оформления заказа покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShipmentsHeader-PlannedShipmentDate"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: tourActionDescriptions.shipmentPlannedDate
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShipmentsHeader-ActualShipmentDate"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: tourActionDescriptions.shipmentActualDate
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Product"]' },
    content: {
      title: 'Изделие',
      description:
        'Наименование изделия. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: `${tourActionDescriptions.shipmentTaskBuyer} По нажатию на наименование открывается карточка покупателя.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Basis"]' },
    content: {
      title: 'Основание',
      description: tourActionDescriptions.shipmentTaskBasis
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Manager"]' },
    content: {
      title: 'Менеджер',
      description: 'Менеджер, указанный в заказе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Note"]' },
    content: {
      title: 'Примечание',
      description: 'Описание заказа или служебное примечание к нему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-History"]' },
    content: {
      title: 'История изменений',
      description: 'Открывает журнал действий по этому заказу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Specification"]' },
    content: {
      title: 'Комплектация',
      description: 'Сущности комплектации сгруппированы по типам.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="ShipmentComplect-Button-PolnayaSpecifikaciya-1"]'
    },
    content: {
      title: 'Полная спецификация',
      description: 'Открывает полную спецификацию изделия из заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: tourActionDescriptions.shipmentSpecificationDesignation
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: tourActionDescriptions.shipmentSpecificationName
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: tourActionDescriptions.shipmentSpecificationUnit
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-KolVo-5"]'
    },
    content: {
      title: 'Кол-во',
      description: tourActionDescriptions.shipmentSpecificationQuantity
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-MediaFiles"]' },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по номеру заказа, артикулу или наименованию изделия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="ShipmentsTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор позиций',
      description:
        'Флажки отмечают позиции для добавления к отгрузке. Флажок в заголовке отмечает все доступные позиции таблицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Check"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Комплектация», «Примечание» и «Накладная на комплектацию».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Order"]'
    },
    content: {
      title: 'Заказ',
      description: 'Номер заказа покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description: tourActionDescriptions.shipmentProductArticle
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Name"]'
    },
    content: {
      title: 'Наименование изделия',
      description:
        'Наименование изделия. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-QuanityPies"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: tourActionDescriptions.customerOrderRemainingQuantity
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description: tourActionDescriptions.shipmentDaysFromOrder
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description: tourActionDescriptions.shipmentDaysRemaining
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Main"]'
    },
    content: {
      title: 'Основание',
      description: tourActionDescriptions.shipmentTaskBasis
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Buyer"]'
    },
    content: {
      title: 'Покупатель',
      description: tourActionDescriptions.shipmentTaskBuyer
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description: tourActionDescriptions.shipmentComplectationLevel
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Status"]'
    },
    content: {
      title: 'Статус',
      description: tourActionDescriptions.shipmentTaskStatus
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description: tourActionDescriptions.shipmentWarehouseReadinessDate
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-DatePlannedLoad"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: tourActionDescriptions.shipmentPlannedDate
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-DateFactShipments"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: tourActionDescriptions.shipmentActualDate
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-PrintOrder"]' },
    content: {
      title: 'Печать позиций заказа',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-ExcelOrder"]' },
    content: {
      title: 'Экспорт позиций заказа в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-AddPositions"]' },
    content: {
      title: 'Добавить',
      description:
        'Переносит отмеченные позиции в список «Выбранные на отгрузку».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-SelectedPositions"] [data-tour-id="IssueShipment-Table-Search"]'
    },
    content: {
      title: 'Поиск по выбранным позициям',
      description:
        'Поиск по номеру заказа, артикулу или наименованию изделия среди выбранных позиций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-SelectedPositions"] [data-tour-id="ShipmentsTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Убрать из отгрузки',
      description:
        'Значок удаления возвращает позицию в список остальных позиций заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-PrintSelected"]' },
    content: {
      title: 'Печать выбранных позиций',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-ExcelSelected"]' },
    content: {
      title: 'Экспорт выбранных позиций в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает карточку заказа без оформления отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Ship"]' },
    content: {
      title: 'Отгрузить',
      description:
        'Открывает окно оформления отгрузки для выбранных позиций. В нём можно уточнить количество и оформить отгрузку.'
    }
  }
];
