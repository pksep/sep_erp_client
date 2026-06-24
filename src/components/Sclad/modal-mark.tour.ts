import { TourStep } from '@/stores/onboarding';

/**
 * @title Отметка о выполнении
 * @type Modal
 */
export const modalMarkTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalMark-Modal"]' },
    content: {
      title: 'Отметка о выполнении',
      description:
        'Модальное окно фиксирует выполнение операции технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Type"]' },
    content: {
      title: 'Тип сущности',
      description: 'Показывает, к чему относится отметка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-DateMark"]' },
    content: {
      title: 'Дата отметки',
      description:
        'Дата создания или редактируемой отметки о выполнении операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Operations"]' },
    content: {
      title: 'Операции',
      description:
        'Показывает предыдущую, текущую и следующую операцию технологического процесса. Отметка создается для текущей операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Completed"]' },
    content: {
      title: 'Выполнено',
      description:
        'Количество сущностей, по которым уже проставлены отметки выполнения на этой операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-QuantityShipped"]' },
    content: {
      title: 'Кол-во отгруженных',
      description:
        'Количество деталей или сборочных единиц, которые уже были отгружены по текущей сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-DateExecution"]' },
    content: {
      title: 'Дата исполнения',
      description:
        'Дата фактического выполнения операции, которая будет сохранена в отметке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Executor"]' },
    content: {
      title: 'Исполнитель',
      description:
        'Сотрудник, который выполнил операцию. Исполнители, связанные с типом операции, выводятся первыми.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-ActualCount"]' },
    content: {
      title: 'Кол-во выполненных',
      description:
        'Фактическое количество выполненных деталей или сборочных единиц в этой отметке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Flaw"]' },
    content: {
      title: 'Брак',
      description:
        'Признак брака для выбранного количества. Такая отметка относится ко всем указанным выполненным сущностям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-TimeDistribution"]' },
    content: {
      title: 'Распределение времени',
      description:
        'Блок показывает расчетное и фактическое время операции. Для партии используется формула: подготовительное время + (основное время + вспомогательное время) * количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CalculatedTimeTitle"]' },
    content: {
      title: 'Расчетное время',
      description:
        'Нормативное время операции, рассчитанное по времени технологического процесса и количеству выполненных сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CalculatedPreTime"]' },
    content: {
      title: 'Подготовительное',
      description:
        'Подготовительное время операции. В расчете партии прибавляется один раз.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CalculatedHelperTime"]' },
    content: {
      title: 'Вспомогательное',
      description:
        'Вспомогательное время операции. В расчете партии умножается на количество выполненных сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CalculatedMainTime"]' },
    content: {
      title: 'Основное',
      description:
        'Основное время операции. В расчете партии умножается на количество выполненных сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CalculatedAllTime"]' },
    content: {
      title: 'Общее время',
      description:
        'Суммарное расчетное время: подготовительное время + вспомогательное время + основное время с учетом количества.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CalculatedOneItem"]' },
    content: {
      title: 'На 1 шт',
      description:
        'Расчет времени для одной детали или одной сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CalculatedBatch"]' },
    content: {
      title: 'На партию',
      description:
        'Расчет времени для всего количества, указанного в отметке о выполнении.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactTimeInput"]' },
    content: {
      title: 'Фактическое время выполнения',
      description:
        'Фактическое время выполнения всей партии в минутах. На основании этого значения пересчитывается основное время.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactTimeDistribution"]' },
    content: {
      title: 'Фактическое распределение',
      description:
        'Таблица показывает распределение фактического времени между подготовительным, вспомогательным и основным временем операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactPreTime"]' },
    content: {
      title: 'Подготовительное',
      description:
        'Подготовительное время в фактическом распределении сохраняется как отдельная часть времени операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactHelperTime"]' },
    content: {
      title: 'Вспомогательное',
      description:
        'Вспомогательное время в фактическом распределении рассчитывается с учетом количества выполненных сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactMainTime"]' },
    content: {
      title: 'Основное',
      description:
        'Основное время в фактическом распределении рассчитывается из фактического времени выполнения партии.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactAllTime"]' },
    content: {
      title: 'Общее время',
      description:
        'Итоговое фактическое время выполнения всей партии по отметке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactOneItem"]' },
    content: {
      title: 'На 1 шт',
      description:
        'Фактическое распределение времени для одной детали или сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-FactBatch"]' },
    content: {
      title: 'На партию',
      description:
        'Фактическое распределение времени для всего количества, указанного в отметке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Note"]' },
    content: {
      title: 'Описание/Примечание',
      description:
        'Свободное описание или комментарий к отметке о выполнении операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-History"]' },
    content: {
      title: 'История изменений',
      description:
        'Открывает историю изменений отметки. Кнопка доступна при редактировании существующей отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает модальное окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Save"]' },
    content: {
      title: 'Сохранить',
      description: 'Создает новую отметку о выполнении операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Update"]' },
    content: {
      title: 'Обновить',
      description: 'Сохраняет изменения в существующей отметке о выполнении.'
    }
  }
];
