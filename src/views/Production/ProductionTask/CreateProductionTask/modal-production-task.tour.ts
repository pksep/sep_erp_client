import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalProductionTask-Main"]';

/**
 * @title Действующие производственные задания
 * @type Modal
 */
export const modalProductionTaskTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Действующие производственные задания',
      description:
        'Найдите нужное производственное задание и выберите его для фильтра по ПЗ.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProductionTask-Filter-Filtr1-1"]`
    },
    content: {
      title: 'Фильтр по статусу',
      description:
        'Фильтрует по статусу ПЗ. Выберите «Действующий», чтобы найти задание для фильтра, или «В архиве», чтобы посмотреть архивные задания.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProductionTask-TypeSwitch"]`
    },
    content: {
      title: 'Тип производства',
      description:
        'Фильтрует по типу производства. Доступны «Все», «Сборка» и «Металлообработка».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ProductionTaskTable-Search"]`
    },
    content: {
      title: 'Поиск',
      description:
        'Поиск по номеру или описанию ПЗ, обозначению или наименованию детали, сборочной единицы или изделия. Чтобы найти основное ПЗ и его подзадачи, введите номер до точки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TaskTable-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Выбор ПЗ',
      description:
        'Отметьте флажок или нажмите на строку действующего ПЗ. Одновременно можно выбрать одно задание.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="TaskTable-Column-Element-2"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ProductionTaskTable-thPZNumber"]`
    },
    content: {
      title: 'Номер ПЗ',
      description:
        'Номер производственного задания. После разделения «.0» обозначает основное ПЗ, а «.1», «.2» и далее — его подзадачи.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ProductionTaskTable-thDateCreate"]`
    },
    content: {
      title: 'Дата создания',
      description: 'Дата, когда было создано производственное задание.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ProductionTaskTable-thType"]`
    },
    content: {
      title: 'ПЗ на Сборку /МО',
      description: 'Тип задания. «СБ» означает сборку, «МО» — металлообработку.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ProductionTaskTable-thDueDate"]`
    },
    content: {
      title: 'Дата выполнения',
      description: 'Плановая дата завершения производственного задания.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ProductionTaskTable-thDescription"]`
    },
    content: {
      title: 'Описание',
      description: 'Описание или примечание из карточки ПЗ.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ProductionTaskTable-thStatus"]`
    },
    content: {
      title: 'Статус',
      description: 'Статус задания в списке. «Действующий» или «В архиве».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProductionTask-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Отменяет выбор и возвращает к фильтрам.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProductionTask-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить',
      description: 'Применяет фильтр по выбранному ПЗ и закрывает окно.'
    }
  }
];
