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
        'Центральный хаб для управления и отслеживания производственных заданий на сборку и металлообработку.'
    }
  },

  // --- Header Filters ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-TypeSwitch"]' },
    content: {
      title: 'Тип производства',
      description:
        'Переключайте вид между Сборкой, Металлообработкой или просматривайте все задания одновременно.'
    }
  },

  // --- Table Section Start ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-TableTitle"]' },
    content: {
      title: 'Таблица заданий',
      description:
        'Основной список производственных заданий с детальной информацией по каждому из них.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-StatusFilter"]' },
    content: {
      title: 'Статус задания',
      description:
        'Фильтруйте задания по их текущему состоянию: Действующие или Архивные.'
    }
  },

  // --- Table & Search ---
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'Находите нужные задания по номеру ПЗ, наименованию или обозначению.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thPZNumber"]' },
    content: {
      title: 'Номер ПЗ',
      description: 'Уникальный идентификатор производственного задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDateCreate"]' },
    content: {
      title: 'Дата создания',
      description: 'Когда задание было сформировано в системе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thType"]' },
    content: {
      title: 'Тип ПЗ',
      description: 'Метка типа: МО (Металлообработка) или СБ (Сборка).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDueDate"]' },
    content: {
      title: 'Дата выполнения',
      description:
        'Срок, к которому задание должно быть завершено. Нажмите для изменения даты.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thDescription"]' },
    content: {
      title: 'Описание',
      description: 'Краткая информация или комментарий к заданию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTaskTable-thStatus"]' },
    content: {
      title: 'Управление статусом',
      description:
        'Позволяет перенести задание в архив или увидеть его текущий статус.'
    }
  },

  // --- Create Button Moved Here ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-CreateButton"]' },
    content: {
      title: 'Создание ПЗ',
      description:
        'Нажмите здесь, чтобы начать процесс создания нового производственного задания.'
    }
  },

  // --- Right Side Panels ---
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Accordion-Metal"]' },
    content: {
      title: 'Операции МО',
      description:
        'Список всех технологических операций по металлообработке в рамках выбранных заданий.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Accordion-Assembly"]' },
    content: {
      title: 'Операции Сборки',
      description: 'Список операций по сборке, сгруппированных по типам.'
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
        'Список сотрудников, назначенных на операции в выбранных ПЗ, с указанием их загрузки.'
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
        'Возможность просмотреть детальный список работ для данного исполнителя.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Уникальный номер сотрудника в системе учёта кадров.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thName"]' },
    content: {
      title: 'ФИО',
      description: 'Имя и фамилия сотрудника, выполняющего работы.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thCount"]' },
    content: {
      title: 'Кол-во позиций',
      description:
        'Общее количество изделий или деталей, назначенных этому сотруднику.'
    },
    options: { placement: 'left' }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTime"]' },
    content: {
      title: 'Необходимое время',
      description:
        'Нормативное время, требуемое сотруднику для выполнения всех назначенных работ.'
    },
    options: { placement: 'left' }
  }
];
