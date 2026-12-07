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
      description:
        'Справочник типов операций, используемых в технологических процессах. В шапке таблицы отдельно сгруппированы учёт выработки и прочие параметры операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTehPage-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер операции в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersNameoperation-2"]'
    },
    content: {
      title: 'Наименование операции',
      description:
        'Наименование типа операции. Нажмите на строку, чтобы выбрать операцию для редактирования или архивации.'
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
        'Флажки в этой группе показывают, какие виды времени операции входят в учёт выработки сотрудника в нормо-часах.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersPreparatory-5"]'
    },
    content: {
      title: 'Подготовительное время',
      description:
        'Флажок показывает, учитывается ли в выработке время подготовки к выполнению операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersAuxiliary-6"]'
    },
    content: {
      title: 'Вспомогательное время',
      description:
        'Флажок показывает, учитывается ли в выработке время на вспомогательные действия при выполнении операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersMain-7"]'
    },
    content: {
      title: 'Основное время',
      description:
        'Флажок показывает, учитывается ли в выработке время непосредственного выполнения операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersOthers-4"]'
    },
    content: {
      title: 'Прочие параметры',
      description:
        'В этой группе указаны признаки ЧПУ и резки, ответственные лица и метод расчёта начала работ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersChpu-8"]'
    },
    content: {
      title: 'С ЧПУ',
      description:
        'Флажок обозначает операции на оборудовании с числовым программным управлением.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersCutcicrle-9"]'
    },
    content: {
      title: 'Резка круга/профиля',
      description: 'Отмечает операции резки круглого проката или профиля.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersCutlist-10"]'
    },
    content: {
      title: 'Листовая резка',
      description: 'Отмечает операции резки листового материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-TechnologicalprocessoperationsTableHeadersResponsible-11"]'
    },
    content: {
      title: 'Ответственные лица',
      description:
        'Логины сотрудников, назначенных ответственными за операции этого типа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OperationTehPage-Column-MetodRaschetaNachalaRabot-12"]'
    },
    content: {
      title: 'Метод расчёта начала работ',
      description:
        'Показывает, как определяется начало работ для операций этого типа. При создании типа можно выбрать «Автоматически», «По дате готовности предыдущей операции» или «По началу работ следующей операции».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTehPage-Button-Sozdat-1"]' },
    content: {
      title: 'Создать',
      description:
        'Открывает форму создания нового типа операции. Укажите наименование, настройте параметры и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OperationTehPage-Button-Redaktirovat-2"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Выберите операцию в таблице и откройте форму редактирования. Измените параметры и нажмите «Сохранить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OperationTehPage-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description:
        'После подтверждения переносит выбранный тип операции и связанные с ним операции техпроцессов в архив.'
    }
  }
];
