import type { TourStep } from '@/stores/onboarding';

/**
 * @title Типы операций
 * @type Страница
 */
export const operationTehPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OperationTehPage-Main"]' },
    content: {
      title: 'Типы операций',
      description: 'Основные элементы страницы «Типы операций».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTehPage-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersNameoperation-2"]'
    },
    content: {
      title: 'Наименование операции',
      description: 'Наименование операции для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersAccounting-3"]'
    },
    content: {
      title: 'Учёт выработки сотрудником в нормо-часах',
      description:
        'Учёт выработки сотрудником в нормо-часах для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersOthers-4"]'
    },
    content: {
      title: 'Прочие параметры',
      description: 'Прочие параметры для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersPreparatory-5"]'
    },
    content: {
      title: 'Подготовительное',
      description: 'Подготовительное для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersAuxiliary-6"]'
    },
    content: {
      title: 'Вспомогательное',
      description: 'Вспомогательное для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersMain-7"]'
    },
    content: {
      title: 'Основное',
      description: 'Основное для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersChpu-8"]'
    },
    content: {
      title: 'С ЧПУ',
      description: 'С ЧПУ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersCutcicrle-9"]'
    },
    content: {
      title: 'Резка круга/профиля',
      description: 'Резка круга/профиля для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersCutlist-10"]'
    },
    content: {
      title: 'Листовая резка',
      description: 'Листовая резка для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersResponsible-11"]'
    },
    content: {
      title: 'Ответственные лица',
      description: 'Ответственные лица для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-MetodRaschetaNachalaRabot-12"]'
    },
    content: {
      title: 'Метод расчета начала работ',
      description: 'Метод расчета начала работ для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTehPage-Button-Sozdat-1"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой позиции в справочник.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTehPage-Button-Redaktirovat-2"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTehPage-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  }
];
