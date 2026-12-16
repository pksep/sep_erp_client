import { TourStep } from '@/stores/onboarding';

/**
 * @title Ревизия
 * @type Страница
 */
export const revisionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Ревизия',
      description:
        'Страница ревизии сверяет фактическое количество на складе с учётным по выбранному типу позиции. В строке доступны история изменений и ввод нового остатка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Revision-Switch"]' },
    content: {
      title: 'Переключатель типа',
      description:
        'Переключатель типа сущности для ревизии: Изделие, Сборочная единица, Деталь, Материал, Инструмент, Оборудование или Инвентарь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableRevisionPagination-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию или обозначению.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableFactoryNumber"]'
    },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение Изделия которое используется для внешнего покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableName"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableRevisionPagination-Thead-Current"]'
    },
    content: {
      title: 'Текущее количество',
      description: 'Текущее количество сущности в системе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableRevisionPagination-Thead-Actual"]'
    },
    content: {
      title: 'Фактическое количество',
      description:
        'Фактическое количество после ревизии. По нажатию на строку значение доступно для редактирования, Enter подтверждает ввод.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableHistoryRevision-Search"]' },
    content: {
      title: 'Поиск по истории',
      description: 'Поиск по истории изменений выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableHistoryRevision-Thead-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableHistoryRevision-Thead-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableHistoryRevision-Thead-RevisionTableName"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableHistoryRevision-Thead-RevisionHistoryTableResponisble"]'
    },
    content: {
      title: 'Ответственный',
      description: 'ФИО пользователя, который внёс изменения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableHistoryRevision-Thead-RevisionHistoryTableWas"]'
    },
    content: {
      title: 'Было',
      description: 'Количество до изменения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableHistoryRevision-Thead-RevisionHistoryTableBecame"]'
    },
    content: {
      title: 'Стало',
      description: 'Количество после изменения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableHistoryRevision-Thead-RevisionHistoryTableDateTime"]'
    },
    content: {
      title: 'Дата и время',
      description: 'Дата и время внесения изменения.'
    }
  }
];
