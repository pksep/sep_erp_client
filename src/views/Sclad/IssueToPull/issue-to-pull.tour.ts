import type { TourStep } from '@/stores/onboarding';

/**
 * @title Склад: задачи на отгрузку
 * @type Страница
 */
export const issueToPullTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="IssueToPull-Main"]' },
    content: {
      title: 'Склад: задачи на отгрузку',
      description: 'Основные элементы страницы «Склад: задачи на отгрузку».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueToPull-Button-OtkrytOtgruzki-1"]'
    },
    content: {
      title: 'Открыть отгрузки',
      description: 'Выполняет действие «Открыть отгрузки».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueToPull-Button-Otgruzit-2"]' },
    content: {
      title: 'Отгрузить',
      description:
        'Открывает форму отгрузки выбранного заказа. После успешной отгрузки количества и статусы в таблице обновляются автоматически с сохранением фильтров и сортировки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueToPull-Button-Pechat-3"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Status"]'
    },
    content: {
      title: 'Статус:',
      description:
        'Готовность можно установить, если есть количество для прикрепления к этому ЗО. Если остаток занят другими ЗО, выбор статуса недоступен, а задача возвращается в «Заказано» или «Просрочено» по сроку. Собственное закреплённое количество остаётся доступным.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Buyer"]'
    },
    content: {
      title: 'Покупатели:',
      description: 'Фильтрация данных по значению «Покупатели:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Filters-Clear"]'
    },
    content: {
      title: 'Сбросить',
      description: 'Выполняет действие «Сбросить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Check"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер записи в текущем списке.'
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
      description: 'Артикул изделия для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Name"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityPies"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Потребность по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description:
        'Дневная разница между `Дата заказа` и `"Дата плановой отгрузки"`.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description:
        'Дневная разница между текущей датой и `"Дата плановой отгрузки"`.'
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
      description: 'Отбор задач по выбранному покупателю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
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
      description:
        'Фильтрация задач по статусу: заказано, отгружено, просрочено или удалено.'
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
      description: 'Дата фактической отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Search"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Check"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер записи в текущем списке.'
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
      description: 'Артикул изделия для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Name"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityPies"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Потребность по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-QuanityDays"]'
    },
    content: {
      title: 'Кол-во дней',
      description:
        'Дневная разница между `Дата заказа` и `"Дата плановой отгрузки"`.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-RemainDays"]'
    },
    content: {
      title: 'Осталось дней',
      description:
        'Дневная разница между текущей датой и `"Дата плановой отгрузки"`.'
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
      description: 'Отбор задач по выбранному покупателю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-LevelComplectation"]'
    },
    content: {
      title: 'Уровень комплектации',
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
      description:
        'Фильтрация задач по статусу: заказано, отгружено, просрочено или удалено.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-StartTime"]'
    },
    content: {
      title: 'Начало работ',
      description:
        'Начало работ это самая ранняя начало работ на самое раннее производственное задание, на самой первой операции этой сущности.'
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
      description: 'Дата фактической отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-ComplectataionReadiness"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description: 'Готовность к комплектации для текущей записи.'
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
      description: 'Общее время на МО заказанного изделия (рекурсивный расчет).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeAssemble"]'
    },
    content: {
      title: 'Время на сборку ч/мин',
      description:
        'Общее время на сборку заказанного изделия (рекурсивный расчет).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeAtAll"]'
    },
    content: {
      title: 'Общая трудоемкость ч/мин',
      description: '`"Время на МО ч/мин" + "Время на сборку ч/мин"`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Search"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ShipmentsIssuePullTable-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  }
];
