import type { TourStep } from '@/stores/onboarding';

/**
 * @title Доска задач
 * @type Страница
 */
export const projectPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по названию, описанию и номеру задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-ProjectSettings"]' },
    content: {
      title: 'Настройки проекта',
      description:
        'Открывает настройки проекта. Доступно создателю проекта с правом редактирования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardViewSwitch-Mode"]' },
    content: {
      title: 'Вид задач',
      description:
        'Переключает задачи между карточками и списком. Поиск и фильтры сохраняются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-AddFilter"]' },
    content: {
      title: 'Добавить фильтр',
      description:
        'Добавляет фильтр по исполнителю, создателю, приоритету, тегу, датам, архиву или подзадачам. Крестик рядом с фильтром убирает его и сбрасывает выбранные значения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Project"]' },
    content: {
      title: 'Проект',
      description:
        'Фильтрует по выбранному проекту и открывает список его досок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Assignees"]' },
    content: {
      title: 'Исполнители',
      description: 'Фильтрует по выбранным исполнителям задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Creators"]' },
    content: {
      title: 'Создатели',
      description: 'Фильтрует по выбранным создателям задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Priority"]' },
    content: {
      title: 'Приоритет',
      description: 'Фильтрует по выбранным приоритетам задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Tag"]' },
    content: {
      title: 'Тег',
      description: 'Фильтрует по выбранным тегам задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-DateRange"]' },
    content: {
      title: 'Даты',
      description:
        'Фильтрует по дате начала работ и требуемому времени готовности. Начало работ должно быть не раньше первой даты, а готовность — не позже последней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Archive"]' },
    content: {
      title: 'Архив',
      description:
        'Фильтрует по типу задач. Доступны варианты «Активные» и «Архивные».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Subtasks"]' },
    content: {
      title: 'Подзадачи',
      description:
        'Фильтрует по наличию родительской задачи. В режиме «Активные» значение «Да» показывает задачи вместе с подзадачами.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-ToggleBoardsPanel"]' },
    content: {
      title: 'Панель досок',
      description: 'Сворачивает и разворачивает список досок проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-AddBoard"]' },
    content: {
      title: 'Добавить доску',
      description:
        'Открывает форму создания доски. Кнопка «Создать» сохраняет доску с указанным названием.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-BoardList"]' },
    content: {
      title: 'Список досок',
      description: 'При выборе доски отображаются её задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-SelectedBoard"]' },
    content: {
      title: 'Редактировать доску',
      description:
        'Значок карандаша появляется при наведении на доску и открывает её настройки. В настройках можно изменить название, участников и период выполнения или восстановить архивную доску.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-BoardArchive"]' },
    content: {
      title: 'Архивные доски',
      description: 'Переключает между активными и архивными досками проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-ArchiveOverview"]' },
    content: {
      title: 'Все архивные задачи',
      description:
        'Открывает общий список архивных задач проекта по доскам и колонкам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-ColumnHeader"]' },
    content: {
      title: 'Колонка задач',
      description:
        'Колонка объединяет задачи. При наличии прав на изменение нажатие на название открывает редактирование, а перетаскивание переносит задачу в другую колонку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-ToggleColumn"]' },
    content: {
      title: 'Свернуть или развернуть колонку',
      description:
        'Скрывает или показывает задачи этой колонки в режиме списка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-ColumnMenu"]' },
    content: {
      title: 'Действия с колонкой',
      description:
        'В меню по троеточию доступны: «Цвет колонки» и «Удалить». Удаление переносит колонку в архив после подтверждения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-AddTask"]' },
    content: {
      title: 'Добавить задачу в колонку',
      description:
        'Открывает форму создания задачи в выбранной колонке. Задача создаётся после заполнения обязательных полей и нажатия «Создать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskCard-Preview"]' },
    content: {
      title: 'Задача',
      description:
        'На карточке видны номер, название, срок готовности, исполнители, приоритет и теги. Нажатие на название открывает задачу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-AddColumn"]' },
    content: {
      title: 'Добавить колонку',
      description: 'Колонка добавляется после ввода названия и нажатия Enter.'
    }
  }
];
