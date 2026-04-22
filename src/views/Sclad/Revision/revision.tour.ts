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
        'Страница ревизии позволяет сверить фактическое количество позиций на складе с данными в системе. Выберите тип сущности (изделие, сборочная единица, деталь, материал, инструмент, оборудование или инвентарь), кликните на строку для просмотра истории изменений или введите новое количество для обновления остатков.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Revision-Switch"]' },
    content: {
      title: 'Переключатель типа',
      description:
        'Выбор типа сущности для ревизии: Изделие, Сборочная единица, Деталь, Материал, Инструмент, Оборудование или Инвентарь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableRevisionPagination-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'Поиск по наименованию или обозначению. Введите текст и нажмите Enter.'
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
        'Артикул позиции. Столбец отображается только для изделий.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности. Необходимо для удобного поиска сущностей с одинаковым или похожим названием. Уникальное поле.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableName"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название сущности (изделие, деталь, материал и т.д.).'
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
        'Фактическое количество после ревизии. Кликните на строку, затем введите новое значение для обновления и нажмите Enter.'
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
      description: 'Порядковый номер записи в истории.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableHistoryRevision-Thead-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение сущности. Необходимо для удобного поиска сущностей с одинаковым или похожим названием. Уникальное поле.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableHistoryRevision-Thead-RevisionTableName"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название сущности в истории изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableHistoryRevision-Thead-RevisionHistoryTableResponisble"]'
    },
    content: {
      title: 'Ответственный',
      description: 'Пользователь, который внёс изменения.'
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
