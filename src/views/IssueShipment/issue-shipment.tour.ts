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
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Name"]' },
    content: {
      title: 'Наименование изделия',
      description:
        'Наименование изделия. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityPies"]' },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Количество изделий в задаче на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-QuanityDays"]' },
    content: {
      title: 'Кол-во дней',
      description:
        'Количество календарных дней от даты заказа до даты плановой отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-RemainDays"]' },
    content: {
      title: 'Осталось дней',
      description:
        'Количество календарных дней от текущей даты до даты плановой отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Main"]' },
    content: {
      title: 'Основание',
      description:
        'Документ, на основании которого создана задача на отгрузку. Нажмите на основание, чтобы открыть документ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: 'Покупатель, для которого создана задача на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description:
        'Средний процент покрытия потребности в комплектующих и материалах для количества из задачи на отгрузку. Для каждой позиции учитывается свободный остаток в пределах потребности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Status"]' },
    content: {
      title: 'Статус',
      description: 'Текущий статус задачи на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#warehouse-readines-date" target="_blank" rel="noopener noreferrer" class="link">Дата</a>, к которой изделие должно быть готово для передачи на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedLoad"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Плановая дата отгрузки изделий по задаче.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DateFactShipments"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Фактическая дата отгрузки изделий по выполненной задаче.'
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
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные таблицы в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках.'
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
