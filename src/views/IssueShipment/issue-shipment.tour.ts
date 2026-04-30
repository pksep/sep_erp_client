import { TourStep } from '@/stores/onboarding';

export const issueShipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Main"]' },
    content: {
      title: 'Задачи на отгрузку',
      description:
        'Раздел для управления отгрузками, сборкой и комплектацией заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Calendar"]' },
    content: {
      title: 'Период',
      description: 'Фильтрация списка задач по дате.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Выберите статус задачи: Заказано, Отгружено, Просрочено или Удалено.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: 'Фильтрация задач по конкретному покупателю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Clear"]' },
    content: {
      title: 'Сбросить',
      description: 'Сброс всех выбранных фильтров.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по номеру заказа, артикулу или наименованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Check"]' },
    content: {
      title: 'Действия',
      description:
        'Меню действий с заказом: комплектация, примечание, накладная.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Order"]' },
    content: {
      title: 'Заказ',
      description: 'Номер заказа на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Article"]' },
    content: {
      title: 'Артикул',
      description: 'Артикул изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Название изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityPies"]' },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Количество изделий в заказе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityDays"]' },
    content: {
      title: 'Кол-во дней',
      description: 'Количество дней с момента заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-RemainDays"]' },
    content: {
      title: 'Осталось дней',
      description: 'Дней до плановой даты отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Main"]' },
    content: {
      title: 'Основание',
      description: 'Документ-основание для задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: 'Покупатель (клиент).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description: 'Процент укомплектованности заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Status"]' },
    content: {
      title: 'Статус',
      description: 'Текущий статус выполнения задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Дата, к которой необходимо произвести сущность, по требованию склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedLoad"]'
    },
    content: {
      title: 'Плановая отгрузка',
      description: 'Дата, когда планируется отгрузка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DateFactShipments"]'
    },
    content: {
      title: 'Фактическая отгрузка',
      description: 'Дата фактической отгрузки заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeMetalloworking"]'
    },
    content: {
      title: 'Время на МО',
      description: 'Время на металлообработку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-TimeAssemble"]' },
    content: {
      title: 'Время на сборку',
      description: 'Время на сборку изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-TimeAtAll"]' },
    content: {
      title: 'Трудоемкость',
      description: 'Общее время, необходимое на выполнение задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-AddOrder"]' },
    content: {
      title: 'Создать заказ',
      description: 'Создание нового заказа на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-EditOrder"]' },
    content: {
      title: 'Редактировать',
      description: 'Редактировать выбранный заказ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-Print"]' },
    content: {
      title: 'Печать',
      description: 'Печать списка задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-Archive"]' },
    content: {
      title: 'Архив',
      description: 'Переместить выбранный заказ в архив.'
    }
  }
];
