import type { TourStep } from '@/stores/onboarding';

/**
 * @title Ревизия в окне комплектации
 * @type Modal
 */
export const modalRevisionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalRevision-Switch"]' },
    content: {
      title: 'Тип складской позиции',
      description:
        'Окно открывается для позиции, на количество которой нажали. Переключатель меняет тип позиций для ревизии.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableRevisionPagination-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'Поиск по наименованию, обозначению или артикулу среди позиций выбранного типа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableFactoryNumber"]'
    },
    content: {
      title: 'Артикул',
      description: 'Артикул изделия в складском справочнике.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableRevisionPagination-Thead-RevisionTableName"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование складской позиции. Двойной клик открывает её краткую информацию при наличии доступа к справочнику.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableRevisionPagination-Thead-Current"]'
    },
    content: {
      title: 'Текущее количество',
      description: 'Количество позиции, которое сейчас хранится в системе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableRevisionPagination-Thead-Actual"]'
    },
    content: {
      title: 'Фактическое количество',
      description:
        'Фактический остаток сохраняется после нажатия Enter и подтверждения. Он должен быть не меньше количества в наборах. После закрытия ревизии данные комплектации обновляются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRevision-CloseButton"]' },
    content: {
      title: 'Закрыть',
      description:
        'Закрывает окно ревизии. Если остатки были изменены, данные комплектации обновятся.'
    }
  }
];
