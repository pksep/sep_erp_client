import { TourStep } from '@/stores/onboarding';

export const issueShipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Main"]' },
    content: {
      title: 'Задачи на отгрузку',
      description:
        'Раздел предназначен для управления задачами на отгрузку, а также контроля комплектации заказов покупателей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Calendar"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Фильтр по периоду даты плановой отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Фильтрация списка по статусу заказа: заказано, просрочено, удалено, отгружено, готово к отгрузке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Buyer"]' },
    content: {
      title: 'Покупатели',
      description: 'Фильтр списка по покупателю. '
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Clear"]' },
    content: {
      title: 'Сбросить',
      description: 'Сброс всех установленных фильтров.'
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
        'При клике по троеточию доступно открытие модальных окон: комплектация, примечание, накладная на комплектацию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Order"]' },
    content: {
      title: 'Заказ',
      description: 'Номер и дата заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Article"]' },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование изделия. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityPies"]' },
    content: {
      title: 'Количество',
      description: 'Количество изделий в заказе покупателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityDays"]' },
    content: {
      title: 'Кол-во дней',
      description:
        'Разница между "Датой заказа" и "Дата плановой отгрузки" в днях.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-RemainDays"]' },
    content: {
      title: 'Осталось дней',
      description:
        'Разница между текущей датой и "Дата плановой отгрузки" в днях.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Main"]' },
    content: {
      title: 'Основание',
      description:
        'Документ, прикрепленный к заказу покупателя и отмеченный пользователем как главный.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: 'Покупатель, на которого оформлен заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description:
        '(доступное кол-во детей заказанного изделия на складе) / (общая потребность детей заказанного изделия)'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Status"]' },
    content: {
      title: 'Статус',
      description: 'Текущий статус выполнения заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedLoad"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DateFactShipments"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Фактическая дата отгрузки по задаче на отгрузку.'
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
      description:
        'Редактирование выбранного заказа (требуется выбор позиции в таблице).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-Print"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-Archive"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранного заказа в архив (требуется выбор позиции в таблице).'
    }
  }
];
