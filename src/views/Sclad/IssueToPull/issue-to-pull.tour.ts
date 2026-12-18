import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Склад: Задачи на отгрузку
 * @type Страница
 */
export const issueToPullTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-Main"]'
    },
    content: {
      title: 'Склад: Задачи на отгрузку',
      description:
        'Подготовка изделий к отгрузке: сроки, готовое количество и оформление отгрузок. Двойной щелчок по строке открывает данные заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Calendar"]'
    },
    content: {
      title: 'Период',
      description: 'Фильтрует по дате плановой отгрузки за выбранный период.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Status"]'
    },
    content: {
      title: 'Статус',
      description:
        'Фильтрует по статусу: «Заказано», «Готово к отгрузке», «Отгружено», «Просрочено» или «Удалено».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Buyer"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Фильтрует по выбранному покупателю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Несоответствие требуемой дате',
      description:
        'Фильтрует по дате требуемой готовности склада: оставляет задачи, у которых этот срок уже прошёл.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Clear"]'
    },
    content: {
      title: 'Сбросить',
      description:
        'Сбрасывает фильтры и поиск, возвращает статусы «Заказано» и «Просрочено».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по номеру заказа, артикулу или наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Check"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Комплектация», «Примечание», «Накладная на комплектацию» и «Производственный путь».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Order"]'
    },
    content: {
      title: 'Заказ',
      description: 'Номер заказа покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description: tourActionDescriptions.shipmentProductArticle
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Name"]'
    },
    content: {
      title: 'Наименование изделия',
      description:
        'Наименование изделия. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityPies"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: tourActionDescriptions.customerOrderRemainingQuantity
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description: tourActionDescriptions.shipmentDaysFromOrder
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description: tourActionDescriptions.shipmentDaysRemaining
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Main"]'
    },
    content: {
      title: 'Основание',
      description: tourActionDescriptions.shipmentTaskBasis
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Buyer"]'
    },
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
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Status"]'
    },
    content: {
      title: 'Статус',
      description: `${tourActionDescriptions.shipmentTaskStatus} По нажатию на статус можно установить или снять «Готово к отгрузке». Готовность доступна при наличии свободного количества изделий, не закреплённого за другими задачами.`
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-ReadyToShipQuantity"]'
    },
    content: {
      title: 'Кол-во готовое к отгрузке',
      description:
        'Количество изделий, закреплённое за задачей. В статусе «Готово к отгрузке» «Добавить» или число открывают изменение количества в пределах потребности и свободного остатка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-StartTime"]'
    },
    content: {
      title: 'Начало работ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" rel="noopener noreferrer" class="link">Дата и время</a> начала первой операции изготовления изделия. При нескольких ПЗ используется ПЗ с самым ранним началом первой операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer" class="link">Разница</a> между расчётным началом работ и началом первой операции, в рабочих часах.<br><br>Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата планируемой фактической отгрузки',
      description: `${tourActionDescriptions.shipmentWarehouseReadinessDate} По нажатию на дату можно изменить срок.`
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-PlanReadiness"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#issue-shipment-calculated-readiness" target="_blank" rel="noopener noreferrer" class="link">Дата и время</a> окончания последней операции изготовления изделия.<br><br>Формула: Начало последней операции + Время её выполнения.<br><br>Расчёт учитывает количество по ПЗ и рабочий календарь оборудования или исполнителя. При нескольких ПЗ используется ПЗ с самым ранним началом первой операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-ExpirationMake"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer" class="link">Разница</a> между требуемым временем готовности изделия по ПЗ и расчётной датой изготовления, в рабочих часах. Плюс — запас времени, минус — опоздание.<br><br>Формула: Требуемое время готовности − Расчётная дата изготовления.'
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
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Comment"]'
    },
    content: {
      title: 'Комментарии',
      description:
        'Комментарии и вложения по задаче на отгрузку. По нажатию на ячейку открываются комментарии.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeMetalloworking"]'
    },
    content: {
      title: 'Время на МО чч:мм',
      description:
        'Суммарное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-vremya-mo" target="_blank" rel="noopener noreferrer" class="link">время на металлообработку</a> изделия и его комплектующих.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeAssemble"]'
    },
    content: {
      title: 'Время на сборку чч:мм',
      description:
        'Суммарное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-vremya-sborki" target="_blank" rel="noopener noreferrer" class="link">время на сборку</a> изделия и входящих сборочных единиц.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeAtAll"]'
    },
    content: {
      title: 'Общая трудоемкость чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-obsschaya-trudoemkost" target="_blank" rel="noopener noreferrer" class="link">Сумма</a> времени на металлообработку и сборку изделия.<br><br>Формула: Время на МО + Время на сборку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-Button-OtkrytOtgruzki-1"]'
    },
    content: {
      title: 'Открыть отгрузки',
      description: 'Открывает список отгрузок по выбранной задаче на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-Button-Otgruzit-2"]'
    },
    content: {
      title: 'Отгрузить',
      description: 'Открывает форму отгрузки изделий по выбранной задаче.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  }
];
