import { TourStep } from '@/stores/onboarding';

export const issueShipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Main"]' },
    content: {
      title: 'Задачи на отгрузку',
      description:
        'Раздел предназначен для управления отгрузками, а также контроля сборки и комплектации заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Calendar"]' },
    content: {
      title: 'Период',
      description:
        'Выбор временного интервала для отображения задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Status"]' },
    content: {
      title: 'Статус',
      description:
        'Фильтрация задач по статусу: заказано, отгружено, просрочено или удалено.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Buyer"]' },
    content: {
      title: 'Покупатель',
      description: 'Отбор задач по выбранному покупателю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Filters-Clear"]' },
    content: {
      title: 'Сброс',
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
      title: 'Действия',
      description:
        'Доступные операции с заказом: комплектация, добавление примечания, оформление накладной.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер записи в текущем списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Order"]' },
    content: {
      title: 'Заказ',
      description: 'Идентификатор заказа на отгрузку.'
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
      description: 'Наименование изделия.'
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
        'Количество дней с момента оформления заказа (разница между датой заказа и датой плановой отгрузки).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-RemainDays"]' },
    content: {
      title: 'Осталось дней',
      description:
        'Количество дней до плановой отгрузки (разница между текущей датой и датой плановой отгрузки).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Main"]' },
    content: {
      title: 'Основание',
      description: 'Документ, являющийся основанием для создания задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-Buyer"]' },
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
        'Степень обеспеченности заказа комплектующими. Рассчитывается как отношение доступного количества на складе к общей потребности.'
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
      element: '[data-tour-id="IssueShipment-Table-StartTime"]'
    },
    content: {
      title: 'Начало работ',
      description: 'Дата и время начала работ по задаче.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-StartTimeDelay"]'
    },
    content: {
      title: 'Просрочка начала работ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно планового начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки относительно расчётного начала работ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedStorageReady"]'
    },
    content: {
      title: 'Готовность склада',
      description:
        'Дата, к которой позиция должна быть подготовлена для передачи на склад или следующий этап.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-PlanReadiness"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Расчётная дата изготовления позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-ExpirationMake"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Количество часов</a> просрочки изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DatePlannedLoad"]'
    },
    content: {
      title: 'Плановая отгрузка',
      description:
        'Запланированная дата отгрузки заказа, позволяющая оценить соблюдение сроков.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-DateFactShipments"]'
    },
    content: {
      title: 'Фактическая отгрузка',
      description: 'Реальная дата отгрузки заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-Comment"]'
    },
    content: {
      title: 'Комментарии',
      description: 'Комментарии и вложения по задаче на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="IssueShipment-Table-TimeMetalloworking"]'
    },
    content: {
      title: 'Время на МО',
      description:
        'Время на металлообработку. Рассчитывается как суммарное время металлообработки изделия с учетом рекурсивного расчета.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-TimeAssemble"]' },
    content: {
      title: 'Время на сборку',
      description:
        'Время на сборку изделия. Рассчитывается как суммарное время сборки изделия с учетом рекурсивного расчета.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Table-TimeAtAll"]' },
    content: {
      title: 'Трудоемкость',
      description:
        'бщее время, необходимое на выполнение задачи. Рассчитывается как сумма времени на металлообработку и сборку заказанного изделия.'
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
        'Редактирование выбранного заказа (требуется выбор позиции в таблице). У сохранённого заказа под таблицей «Все позиции по заказу» есть отдельный экспорт в Excel. Он не сохраняет и не выгружает черновик формы; печать формы остаётся самостоятельным действием.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="IssueShipment-Buttons-ExcelExport"]' },
    content: {
      title: 'Экспорт в EXCEL',
      description:
        'Откройте панель справа, выберите столбцы и экспортируйте все задачи по текущим фильтрам.'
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
