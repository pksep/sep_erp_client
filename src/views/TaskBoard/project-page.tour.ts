import type { TourStep } from '@/stores/onboarding';

/**
 * @title Проект
 * @type Страница
 */
export const projectPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Main"]' },
    content: {
      title: 'Проект',
      description:
        'При выборе доски её адрес появляется в строке браузера. Скопируйте этот адрес, чтобы другой участник открыл именно эту доску. Доступ определяется правами проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-ColumnMovePermission"]' },
    content: {
      title: 'Разрешение колонки',
      description:
        'Разрешите выводить задачи из колонки всем участникам или только контроллерам задач. Перемещение внутри колонки и в неё не ограничивается этой настройкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProjectPage-Button-SvernutIliRazvernutPanelDosok-1"]'
    },
    content: {
      title: 'Свернуть или развернуть панель досок',
      description: 'Выполняет действие «Свернуть или развернуть панель досок».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Button-DobavitDosku-2"]' },
    content: {
      title: 'Добавить доску',
      description: 'Выполняет действие «Добавить доску».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Button-Deistvie3-3"]' },
    content: {
      title: 'Действие 3',
      description: 'Выполняет действие «Действие 3».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Button-Deistvie4-4"]' },
    content: {
      title: 'Действие 4',
      description: 'Выполняет действие «Действие 4».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Button-Deistvie5-5"]' },
    content: {
      title: 'Действие 5',
      description: 'Выполняет действие «Действие 5».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProjectPage-Button-Deistvie6-6"]' },
    content: {
      title: 'Действие 6',
      description: 'Выполняет действие «Действие 6».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectPage-Field-NazvanieKolonki-2"]'
    },
    content: {
      title: 'Название колонки',
      description: 'Поле «Название колонки».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProjectPage-Button-DobavitKolonku-7"]'
    },
    content: {
      title: 'Добавить колонку',
      description: 'Выполняет действие «Добавить колонку».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskCard-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskPrioritySelect-Button-Deistvie1-1"]'
    },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskTagsSelect-Button-NeVybran-1"]' },
    content: {
      title: '+ Не выбран',
      description: 'Выполняет действие «+ Не выбран».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardUserFilter-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardUserFilter-Button-Element-1"]' },
    content: {
      title: '+',
      description: 'Выполняет действие «+».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BoardUserFilter-Filter-PoiskPoFioLoginuIliTabelnomuNomeru-2"]'
    },
    content: {
      title: 'Поиск по ФИО, логину или табельному номеру',
      description:
        'Фильтрация данных по значению «Поиск по ФИО, логину или табельному номеру».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BoardUserFilter-Button-Deistvie2-2"]'
    },
    content: {
      title: 'Действие 2',
      description: 'Выполняет действие «Действие 2».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TaskBoardFilters-Button-OtkrytNastroikiProekta-1"]'
    },
    content: {
      title: 'Открыть настройки проекта',
      description: 'Выполняет действие «Открыть настройки проекта».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Filter-Poisk-1"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Button-DobavitFiltr-2"]'
    },
    content: {
      title: 'Добавить фильтр',
      description: 'Выполняет действие «Добавить фильтр».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Button-Deistvie3-3"]'
    },
    content: {
      title: 'Действие 3',
      description: 'Выполняет действие «Действие 3».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Filter-Proekt-2"]' },
    content: {
      title: 'Проект:',
      description: 'Фильтрация данных по значению «Проект:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Filter-Ispolniteli-3"]'
    },
    content: {
      title: 'Исполнители:',
      description: 'Фильтрация данных по значению «Исполнители:».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TaskBoardFilters-Button-UbratFiltrIspolniteli-4"]'
    },
    content: {
      title: 'Убрать фильтр «Исполнители»',
      description: 'Выполняет действие «Убрать фильтр «Исполнители»».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Filter-Prioritet-4"]'
    },
    content: {
      title: 'Приоритет:',
      description: 'Фильтрация данных по значению «Приоритет:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Button-UbratFiltrPrioritet-5"]'
    },
    content: {
      title: 'Убрать фильтр «Приоритет»',
      description: 'Выполняет действие «Убрать фильтр «Приоритет»».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskBoardFilters-Filter-Teg-5"]' },
    content: {
      title: 'Тег:',
      description: 'Фильтрация данных по значению «Тег:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Button-UbratFiltrTeg-6"]'
    },
    content: {
      title: 'Убрать фильтр «Тег»',
      description: 'Выполняет действие «Убрать фильтр «Тег»».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Filter-Podzadachi-6"]'
    },
    content: {
      title: 'Подзадачи:',
      description: 'Фильтрация данных по значению «Подзадачи:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskBoardFilters-Button-UbratFiltrPodzadachi-7"]'
    },
    content: {
      title: 'Убрать фильтр «Подзадачи»',
      description: 'Выполняет действие «Убрать фильтр «Подзадачи»».'
    }
  }
];
