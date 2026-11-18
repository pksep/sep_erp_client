import type { TourStep } from '@/stores/onboarding';

/**
 * @title Проекты
 * @type Страница
 */
export const projectsPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Comments-assigned"]' },
    content: {
      title: 'Комментарии в задачах для меня',
      description:
        'Иконка показывает количество всех комментариев, включая ответы. Плашка с плюсом показывает новые комментарии. Они становятся прочитанными после открытия соответствующей задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Comments-created"]' },
    content: {
      title: 'Комментарии в моих задачах',
      description:
        'Сумма относится ко всем задачам раздела, не только к загруженной странице. Такой же компонент в строке показывает комментарии только этой задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Tasks-assigned"]' },
    content: {
      title: 'Задачи для меня',
      description:
        'Задачи, в которых вы назначены исполнителем, начиная с ближайшего требуемого времени готовности. Раскрытие всех блоков запоминается для вашего аккаунта после перезагрузки; строка открывает задачу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Tasks-created"]' },
    content: {
      title: 'Мои задачи',
      description:
        'Задачи, которые создали вы. Задачи показаны компактными строками со статусом колонки, сроком, подзадачами, тегами, комментариями и исполнителями. Задачи без даты находятся в конце; следующая порция загружается при прокрутке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Tasks-created-Sort"]' },
    content: {
      title: 'Сортировка задач',
      description:
        'Кнопка «Срок» сортирует по требуемому времени готовности, кнопка «Начало» сортирует по дате начала работ. Задачи без выбранной даты остаются в конце.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectsPage-Tasks-assigned-Sort"]' },
    content: {
      title: 'Сортировка задач',
      description:
        'Кнопка «Срок» сортирует по требуемому времени готовности, кнопка «Начало» сортирует по дате начала работ. Задачи без выбранной даты остаются в конце.'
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
