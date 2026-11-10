import type { TourStep } from '@/stores/onboarding';

/**
 * @title Склад: задачи на отгрузку
 * @type Страница
 * Описания и расчёты: erp_docs/src/guide/glossary.md и guide/formulas/0001-formulas.md.
 * Действия: тур страницы «Задачи на отгрузку» и штатные складские формы.
 */
export const issueToPullTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-Main"]'
    },
    content: {
      title: 'Склад: задачи на отгрузку',
      description:
        'Раздел предназначен для управления отгрузками, а также контроля сборки и комплектации заказов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Calendar"]'
    },
    content: {
      title: 'Период',
      description:
        'Выбор временного интервала для отображения задач на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Status"]'
    },
    content: {
      title: 'Статус',
      description:
        'Фильтрация задач по статусу: заказано, отгружено, просрочено или удалено.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Buyer"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Отбор задач по выбранному покупателю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Несоответствие требуемой дате',
      description:
        'Показывает позиции, у которых дата требуемой готовности склада ранее текущего момента.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Clear"]'
    },
    content: {
      title: 'Сбросить',
      description: 'Сброс всех установленных фильтров.'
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
        'Доступные операции с заказом: комплектация, добавление примечания, оформление накладной.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Order"]'
    },
    content: {
      title: 'Заказ',
      description: 'Идентификатор заказа на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Name"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityPies"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Количество изделий в заказе покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-kol-vo-dney" target="_blank" rel="noopener noreferrer">Количество дней</a> с момента оформления заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-ostalos-dney" target="_blank" rel="noopener noreferrer">Количество дней</a> до плановой отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Main"]'
    },
    content: {
      title: 'Основание',
      description: 'Документ, являющийся основанием для создания задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Buyer"]'
    },
    content: {
      title: 'Покупатель',
      description: 'Контрагент, оформивший заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
      description:
        'Степень обеспеченности заказа комплектующими. <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-uroven-komplektatsii" target="_blank" rel="noopener noreferrer">(доступное кол-во детей заказанного изделия на складе) / (общая потребность детей заказанного изделия)</a>.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Status"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущий статус выполнения задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-ReadyToShipQuantity"]'
    },
    content: {
      title: 'Кол-во готовое к отгрузке',
      description:
        'Для статуса «Готово к отгрузке» нажмите «Добавить» или сохранённое число, чтобы закрепить количество за этим ЗО в пределах потребности и остатка, не назначенного другим ЗО. При уменьшении остатка сначала сокращается готовое количество у наиболее новых по дате создания ЗО. Для остальных статусов отображается прочерк.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-StartTime"]'
    },
    content: {
      title: 'Начало работ',
      description:
        'Самое раннее начало работ по производственным заданиям изделия, на второй операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка начала работ, ч',
      description:
        'Просрочка начала работ по операции в рабочих часах: <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Расчётное начало работ − Начало работ</a>.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description: 'Дата, к которой изделие должно быть готово на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-PlanReadiness"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculate-needs-time" target="_blank" rel="noopener noreferrer">Расчётная дата изготовления</a> по последней операции последнего ПЗ изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-ExpirationMake"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        'Просрочка изготовления в часах: <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Требуемая дата готовности – Расчётная дата изготовления</a>.'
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
      description: 'Реальная дата отгрузки заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Comment"]'
    },
    content: {
      title: 'Комментарии',
      description: 'Комментарии к текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeMetalloworking"]'
    },
    content: {
      title: 'Время на МО ч/мин',
      description:
        'Общее <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-vremya-mo" target="_blank" rel="noopener noreferrer">время на МО</a> заказанного изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeAssemble"]'
    },
    content: {
      title: 'Время на сборку ч/мин',
      description:
        'Общее <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-vremya-sborki" target="_blank" rel="noopener noreferrer">время на сборку</a> заказанного изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeAtAll"]'
    },
    content: {
      title: 'Общая трудоемкость ч/мин',
      description:
        'Общее время, необходимое на выполнение задачи. <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zo-obsschaya-trudoemkost" target="_blank" rel="noopener noreferrer">"Время на МО ч/мин" + "Время на сборку ч/мин"</a>.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShipmentsIssuePullTable-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Готово к отгрузке',
      description:
        'Изменение статуса выбранной задачи на «Готово к отгрузке». Готовность можно установить, если есть количество для прикрепления к этому ЗО. Если остаток занят другими ЗО, выбор статуса недоступен, а задача возвращается в «Заказано» или «Просрочено» по сроку. Собственное закреплённое количество остаётся доступным.'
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
      description:
        'Открывает форму отгрузки выбранного заказа. После успешной отгрузки количества и статусы в таблице обновляются автоматически с сохранением фильтров и сортировки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: 'Печать списка задач на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: 'Выгрузка списка задач на отгрузку в Excel.'
    }
  }
];
