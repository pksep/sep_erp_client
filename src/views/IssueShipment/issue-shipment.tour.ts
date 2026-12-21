import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Задачи на отгрузку
 * @type Страница
 */
export const issueShipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Main"]' },
    content: {
      title: 'Задачи на отгрузку',
      description:
        'Задачи на отгрузку изделий покупателям: количество, сроки, комплектация и статусы. Двойной щелчок по строке открывает данные заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Calendar"]' },
    content: {
      title: 'Период',
      description: 'Фильтрует по дате плановой отгрузки за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Фильтрует по статусу: «Заказано», «Готово к отгрузке», «Отгружено», «Просрочено» или «Удалено».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: 'Фильтрует по выбранному покупателю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Clear"]' },
    content: {
      title: 'Сбросить',
      description:
        'Сбрасывает фильтры и поиск, возвращает статусы «Заказано» и «Просрочено».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по номеру заказа, артикулу или наименованию изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Check"]' },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Комплектация», «Примечание» и «Накладная на комплектацию».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Order"]' },
    content: {
      title: 'Заказ',
      description: 'Номер заказа покупателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Article"]' },
    content: {
      title: 'Артикул изделия',
      description: tourActionDescriptions.shipmentProductArticle
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Name"]' },
    content: {
      title: 'Наименование изделия',
      description:
        'Наименование изделия. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityPies"]' },
    content: {
      title: 'Потребность по заказам покупателя',
      description: tourActionDescriptions.customerOrderRemainingQuantity
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityDays"]' },
    content: {
      title: 'Кол-во дней',
      description: tourActionDescriptions.shipmentDaysFromOrder
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-RemainDays"]' },
    content: {
      title: 'Осталось дней',
      description: tourActionDescriptions.shipmentDaysRemaining
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Main"]' },
    content: {
      title: 'Основание',
      description: tourActionDescriptions.shipmentTaskBasis
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: tourActionDescriptions.shipmentTaskBuyer
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description: tourActionDescriptions.shipmentComplectationLevel
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Status"]' },
    content: {
      title: 'Статус',
      description: tourActionDescriptions.shipmentTaskStatus
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description: tourActionDescriptions.shipmentWarehouseReadinessDate
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedLoad"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: tourActionDescriptions.shipmentPlannedDate
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DateFactShipments"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: tourActionDescriptions.shipmentActualDate
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-AddOrder"]' },
    content: {
      title: 'Создать заказ',
      description: 'Открывает форму создания заказа на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-EditOrder"]' },
    content: {
      title: 'Редактировать',
      description: 'Открывает выбранный заказ для редактирования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-Print"]' },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-Archive"]' },
    content: {
      title: 'Архив',
      description: 'Открывает подтверждение переноса выбранного заказа в архив.'
    }
  }
];
