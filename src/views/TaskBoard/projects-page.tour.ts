import type { TourStep } from '@/stores/onboarding';

/**
 * @title Проекты
 * @type Страница
 */
export const projectsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Comments-assigned"]' },
    content: {
      title: 'Новые комментарии в задачах для меня',
      description:
        'Число рядом с иконкой показывает, сколько новых комментариев в задачах для вас. Они становятся прочитанными после открытия соответствующей задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Comments-created"]' },
    content: {
      title: 'Новые комментарии в моих задачах',
      description:
        'Число рядом с иконкой показывает, сколько новых комментариев во всех созданных вами задачах. Под названием каждой задачи также показан прогресс подзадач, если они есть.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Tasks-assigned"]' },
    content: {
      title: 'Задачи для меня',
      description:
        'Таблица задач, в которых вы назначены исполнителем. По умолчанию первыми идут задачи с ближайшим сроком готовности. Фильтрует по проектам, их колонкам и исполнителям и запоминает выбор. Под заголовками есть поиск по названию задачи. Нажмите на название задачи, чтобы открыть её.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Tasks-created"]' },
    content: {
      title: 'Мои задачи',
      description:
        'Таблица задач, которые создали вы. Фильтрует по проектам, их колонкам и исполнителям и запоминает выбор. Норма времени показана в минутах, просрочка изготовления в рабочих часах. Нажмите на заголовок «Просрочка изготовления», чтобы сначала увидеть самые просроченные задачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectsPage-Tasks-created-Sort-startDate"]'
    },
    content: {
      title: 'Сортировка задач',
      description:
        'Нажмите на заголовок «Дата начала работ» или «Требуемое время готовности», чтобы поменять порядок задач. Задачи без выбранной даты остаются в конце.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectsPage-Tasks-assigned-Sort-startDate"]'
    },
    content: {
      title: 'Сортировка задач',
      description:
        'Нажмите на заголовок «Дата начала работ» или «Требуемое время готовности», чтобы поменять порядок задач. Задачи без выбранной даты остаются в конце.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Main"]' },
    content: {
      title: 'Проекты',
      description:
        'Все доступные проекты показаны в одном списке. Избранные отмечены звездой и находятся в его начале. История изменений по умолчанию свёрнута. Откройте её стрелкой на правой панели, чтобы просмотреть ленту отдельно от проектов и задач. При наведении на карточку чужого проекта появляется аватар создателя. В своих проектах доступна кнопка редактирования, если оно разрешено вашей роли.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Button-Deistvie1-1"]' },
    content: {
      title: 'Убрать из избранного',
      description: 'Снимает звезду и возвращает проект в обычную часть списка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Button-Deistvie2-2"]' },
    content: {
      title: 'Редактировать избранный проект',
      description:
        'Открывает редактирование проекта, если вы его создатель и ваша роль разрешает изменение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Button-Deistvie3-3"]' },
    content: {
      title: 'Добавить в избранное',
      description:
        'Отмечает проект звездой и перемещает его в начало общего списка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Button-Deistvie4-4"]' },
    content: {
      title: 'Редактировать проект',
      description:
        'Открывает редактирование проекта, если вы его создатель и ваша роль разрешает изменение.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectMembersBadge-Button-Uchastnikov-1"]'
    },
    content: {
      title: 'участников',
      description: 'Выполняет действие «участников».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Field-Pole2-2"]' },
    content: {
      title: 'Поле 2',
      description: 'Поле «Поле 2».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Filter-Uchastniki-1"]' },
    content: {
      title: 'Участники:',
      description: 'Фильтрация данных по значению «Участники:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Element-1"]' },
    content: {
      title: '✕',
      description: 'Выполняет действие «✕».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-DobavitTeg-2"]' },
    content: {
      title: '+ Добавить тег',
      description: 'Выполняет действие «+ Добавить тег».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProject-Field-VvediteOpisanieProekta-3"]'
    },
    content: {
      title: 'Введите описание проекта',
      description: 'Поле «Введите описание проекта».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Otmenit-3"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-Sohranit-4"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProject-Button-VArhiv-5"]' },
    content: {
      title: 'В Архив',
      description: 'Выполняет действие «В Архив».'
    }
  }
];
