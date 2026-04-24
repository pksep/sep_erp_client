import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для страницы Производственные задания
 * @type Страница
 */
export const productionTaskTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Main"]' },
    content: {
      title: 'Производственные задания',
      description:
        'Основной список производственных заданий для планирования и контроля.'
    }
  },

  // --- Header Filters ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-TypeSwitch"]' },
    content: {
      title: 'Тип производства',
      description:
        'Фильтр типа производственных заданий: все, сборка или металлообработка.'
    }
  },

  // --- Table Section Start ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-TableTitle"]' },
    content: {
      title: 'Таблица заданий',
      description:
        'Таблица производственных заданий, отсортированных по сроку выполнения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-StatusFilter"]' },
    content: {
      title: 'Статус задания',
      description:
        'Фильтр статуса производственных заданий: текущие или архивные.'
    }
  },

  // --- Table & Search ---
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'Поиск производственных заданий по номеру и связанным сущностям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thPZNumber"]' },
    content: {
      title: 'Номер ПЗ',
      description:
        'Номер производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDateCreate"]' },
    content: {
      title: 'Дата создания',
      description:
        'Дата создания производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thType"]' },
    content: {
      title: 'Тип ПЗ',
      description:
        'Тип производственного задания: МО или СБ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDueDate"]' },
    content: {
      title: 'Дата выполнения',
      description:
        'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDescription"]' },
    content: {
      title: 'Описание',
      description:
        'Описание или комментарий к производственному заданию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thStatus"]' },
    content: {
      title: 'Управление статусом',
      description:
        'Статус производственного задания и управление архивированием.'
    }
  },

  // --- Create Button Moved Here ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-CreateButton"]' },
    content: {
      title: 'Создание ПЗ',
      description:
        'Создание нового производственного задания.'
    }
  },

  // --- Right Side Panels ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Accordion-Metal"]' },
    content: {
      title: 'Операции МО',
      description:
        'Список операций металлообработки по выбранному ПЗ или текущей выборке.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Accordion-Assembly"]' },
    content: {
      title: 'Операции Сборки',
      description:
        'Список сборочных операций по выбранному ПЗ или текущей выборке.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Accordion-Executors"]'
    },
    content: {
      title: 'Исполнители',
      description:
        'Сводка по исполнителям, назначенным на операции выбранного ПЗ или текущей выборки.'
    },
    options: { placement: 'left' }
  },

  // --- Executors Table Columns ---
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Executors-thPopover"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'Доступные действия по выбранному исполнителю.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTabel"]' },
    content: {
      title: 'Табельный номер',
      description:
        'Табельный номер сотрудника.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thName"]' },
    content: {
      title: 'ФИО',
      description:
        'ФИО исполнителя.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thCount"]' },
    content: {
      title: 'Кол-во позиций',
      description:
        'Количество позиций, попавших в текущую выборку по исполнителю.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTime"]' },
    content: {
      title: 'Необходимое время',
      description:
        'Расчетное время, необходимое исполнителю для выполнения работ.'
    },
    options: { placement: 'left' }
  }
];
