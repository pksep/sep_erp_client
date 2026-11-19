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
        'Фильтрует по несоответствию требуемой дате: оставляет позиции, у которых дата требуемой готовности склада ранее текущего момента.'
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
        'В меню по троеточию доступны: «Комплектация», «Примечание», «Накладная на комплектацию» и «Производственный путь».'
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
      title: 'Количество из задачи на отгрузку',
      description: 'Количество изделий в задаче на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description:
        'Дневная разница между Дата заказа и "Дата плановой отгрузки".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description:
        'Дневная разница между текущей датой и "Дата плановой отгрузки".'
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
      title: 'Покрытие детей',
      description:
        'Среднее покрытие непосредственных детей изделия с равными весами, округлённое до целого процента. Для каждого ребёнка: покрытие = min(свободный остаток / потребность, 1) × 100%; потребность = норма на изделие × количество задачи отгрузки. Свободный остаток = max(0, на складе − в наборах). Избыток одного ребёнка не покрывает нехватку другого. Один полностью обеспеченный ребёнок из восьми даёт 13%, независимо от норм. Дети с нулевой потребностью не участвуют в среднем.'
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
        'Самая ранняя дата начала работ по самому раннему производственному заданию.'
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
      title: 'Дата планируемой фактической отгрузки',
      description:
        'Дата и время, к которым изделие должно быть готово на складе. Нажмите на значение, выберите дату, укажите часы и минуты и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-PlanReadiness"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#issue-shipment-calculated-readiness" target="_blank" rel="noopener noreferrer">Расчётное окончание последней операции изделия</a>: начало операции плюс время её выполнения с учётом количества в партии и рабочего календаря. При нескольких партиях используется партия с самым ранним началом первой операции. Если дата отсутствует, ячейка с прочерком выделяется красным.'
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
      description: 'Дата запланированной отгрузки.'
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
      title: 'Изменение статуса',
      description:
        'Изменение статуса выбранной задачи на «Готово к отгрузке». Готовность можно установить, если есть количество для прикрепления к этому ЗО. Если остаток занят другими ЗО, выбор статуса недоступен, а задача возвращается в «Заказано» или «Просрочено» по сроку.'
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
