import type { TourStep } from '@/stores/onboarding';

/**
 * @title Проекты
 * @type Страница
 */
export const projectsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Main"]' },
    content: {
      title: 'Проекты',
      description:
        'На странице собраны доступные проекты и задачи. Здесь можно открыть доски проекта, посмотреть сроки задач на диаграмме и историю изменений.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-ViewSwitch"]' },
    content: {
      title: 'Основной вид и диаграмма',
      description:
        '«Основной вид» показывает список проектов, таблицы задач и историю изменений. «Диаграмма» показывает сроки задач на календаре.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-AllProjects"]' },
    content: {
      title: 'Все проекты',
      description:
        'Список доступных проектов. Избранные идут первыми. Перетаскивание меняет порядок карточек среди избранных или среди остальных проектов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-NewProject"]' },
    content: {
      title: 'Новый проект',
      description: 'Открывает форму создания проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-ProjectCard"]' },
    content: {
      title: 'Карточка проекта',
      description:
        'По нажатию открываются доски проекта. Звезда добавляет проект в избранное, а при наведении на карточку чужого проекта появляется аватар создателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Favorite"]' },
    content: {
      title: 'Убрать из избранного',
      description: 'Снимает звезду и возвращает проект в обычную часть списка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-EditableProject"]' },
    content: {
      title: 'Редактировать проект',
      description:
        'Значок карандаша появляется при наведении на карточку и открывает настройки проекта. Доступно создателю проекта с правом редактирования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectMembersBadge-Members"]' },
    content: {
      title: 'Участники проекта',
      description:
        'Число участников проекта. Список участников открывается при наведении или нажатии.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProjectsPage-Tasks-created"] [data-tour-id="ProjectsTasksSection-Title"]'
    },
    content: {
      title: 'Задачи, созданные мной',
      description:
        'Таблица задач, созданных текущим пользователем. По умолчанию первыми идут задачи с ближайшим сроком готовности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProjectsPage-Tasks-assigned"] [data-tour-id="ProjectsTasksSection-Title"]'
    },
    content: {
      title: 'Задачи для меня',
      description:
        'Таблица задач, в которых текущий пользователь назначен исполнителем. По умолчанию первыми идут задачи с ближайшим сроком готовности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-ActivityToggle"]' },
    content: {
      title: 'История изменений',
      description: 'Сворачивает и разворачивает ленту изменений по задачам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsActivity-Title"]' },
    content: {
      title: 'История изменений',
      description:
        'Показывает автора, время и содержание изменения. По нажатию на запись открывается задача.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsActivity-Scope"]' },
    content: {
      title: 'Мои и общие изменения',
      description:
        '«Мои» показывает изменения, относящиеся к текущему пользователю. «Общие» показывает изменения по всем доступным задачам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsActivity-More"]' },
    content: {
      title: 'Показать ещё',
      description: 'Показывает более ранние записи истории изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsGantt-Today"]' },
    content: {
      title: 'Сегодня',
      description: 'Прокручивает диаграмму к текущей дате.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsGantt-ProjectFilter"]' },
    content: {
      title: 'Проект',
      description: 'Фильтрует диаграмму по выбранному проекту.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsGantt-AssigneeFilter"]' },
    content: {
      title: 'Исполнители',
      description: 'Фильтрует задачи на диаграмме по выбранным исполнителям.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsGantt-Project"]' },
    content: {
      title: 'Проект на диаграмме',
      description:
        'Стрелка сворачивает и разворачивает задачи проекта. По нажатию на название открываются его доски.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsGantt-Timeline"]' },
    content: {
      title: 'Календарь задач',
      description:
        'Полоса задачи показывает период от даты начала работ до требуемого времени готовности. По нажатию на полосу открывается задача.'
    }
  }
];

// Одни и те же подсказки используются в обеих таблицах задач.
export const projectsTasksSectionTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ProjectsTasksSection-ProjectFilter"]'
    },
    content: {
      title: 'Все проекты',
      description: 'Фильтрует по выбранным проектам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-ColumnFilter"]' },
    content: {
      title: 'Все колонки',
      description:
        'Фильтрует по выбранным колонкам досок. В списке указаны доска и проект каждой колонки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectsTasksSection-AssigneeFilter"]'
    },
    content: {
      title: 'Все исполнители',
      description: 'Фильтрует по выбранным исполнителям задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-NewComments"]' },
    content: {
      title: 'Новые комментарии',
      description:
        'Число непрочитанных комментариев в задачах этой таблицы. Комментарии отмечаются прочитанными при открытии задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-Number"]' },
    content: {
      title: 'Номер',
      description: 'Номер задачи с ключом проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-Task"]' },
    content: {
      title: 'Задача',
      description:
        'Наименование задачи со счётчиками комментариев и подзадач. По нажатию на название открывается задача.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-Priority"]' },
    content: {
      title: 'Приоритет',
      description: 'Срочность задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-Tags"]' },
    content: {
      title: 'Теги',
      description: 'Метки проекта, назначенные задаче.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-StartDate"]' },
    content: {
      title: 'Дата начала работ',
      description:
        'Запланированное начало работ. Нажатие на заголовок сортирует задачи по этой дате.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-DueDate"]' },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которым задача должна быть выполнена. Нажатие на заголовок сортирует задачи по сроку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-TimeNorm"]' },
    content: {
      title: 'Норма времени, мин',
      description: 'Плановая длительность работы над задачей в минутах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectsTasksSection-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, ч',
      description:
        'Отклонение от срока в рабочих часах. Отрицательное значение означает просрочку, а нажатие на заголовок сортирует задачи по этому столбцу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-Assignees"]' },
    content: {
      title: 'Исполнители',
      description: 'Сотрудники, которым поручено выполнение задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-Column"]' },
    content: {
      title: 'Колонка',
      description: 'Колонка, в которой задача отображается на доске.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsTasksSection-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию задачи.'
    }
  }
];
