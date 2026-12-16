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
        'В карточке заказа покупателя можно посмотреть сроки, состав комплекта, связанные позиции и документы. На складе здесь также выбирают позиции для отгрузки.'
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
      description: 'Номер заказа покупателя в заголовке карточки.'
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
      description: 'Текущее состояние заказа на отгрузку.'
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
      description: 'Дата, на которую запланирована отгрузка заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShipmentsHeader-ActualShipmentDate"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description:
        'В статусе «Отгружено» показывается сохранённая дата отгрузки. При отсутствии значения отображается прочерк.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Product"]' },
    content: {
      title: 'Изделие',
      description:
        'Изделие, заказанное покупателем. По нажатию на название открывается краткая информация.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Buyer"]' },
    content: {
      title: 'Покупатель',
      description:
        'Компания, для которой оформлен заказ. По нажатию на наименование открывается её карточка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipments-Basis"]' },
    content: {
      title: 'Основание',
      description:
        'Документ, на основании которого оформлен заказ. По нажатию на ссылку открывается файл.'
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
      description: 'Обозначение позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-Specification"] [data-tour-id="TableSpecification-Column-KolVo-5"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Количество сущности на весь заказ.'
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
        'В меню по троеточию доступны: «Комплектация», «Примечание», «Накладная на комплектацию».'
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
      description: 'Номер заказа или подзаказа по позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description: 'Артикул изделия в позиции заказа.'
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
      description:
        'Количество дней между датой заказа и датой плановой отгрузки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description:
        'Количество дней до даты плановой отгрузки. Отрицательное значение означает просрочку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Main"]'
    },
    content: {
      title: 'Основание',
      description:
        'Документ, на основании которого оформлена позиция. По нажатию на название открывается прикреплённый файл.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Buyer"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Компания, для которой оформлена позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description: 'Процент готовности позиции к комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-Status"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущий статус позиции заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description: 'Дата и время, к которым склад должен подготовить позицию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-DatePlannedLoad"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата, на которую запланирована отгрузка позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipments-OrderPositions"] [data-tour-id="IssueShipment-Table-DateFactShipments"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Дата отгрузки позиции со статусом «Отгружено».'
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
