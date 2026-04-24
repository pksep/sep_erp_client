import { TourStep } from '@/stores/onboarding';

export const baseProductsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Main"]' },
    content: {
      title: 'База продукции',
      description:
        'База изделий, сборок и деталей. Здесь смотрят состав сущностей первого уровня и переходят к созданию, редактированию и архивации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Attention"]' },
    content: {
      title: 'Фильтр по отметке',
      description:
        'Фильтр позиций с отметкой выделения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description:
        'Сортировка списка по дате создания карточек.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Показать мои',
      description:
        'На этой странице фильтр по текущему пользователю не используется.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Discontinued"]' },
    content: {
      title: 'Снято с производства',
      description:
        'Фильтр позиций, снятых с производства.'
    }
  },
  // --- ТАБЛИЦА ИЗДЕЛИЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Product"]' },
    content: {
      title: 'Таблица Изделий',
      description:
        'Таблица изделий.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Product"] [data-tour-id="BaseProducts-Table-Quantity"]'
    },
    content: {
      title: 'Количество изделий',
      description: 'Количество изделий, найденных с учетом фильтров.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Product"] [data-tour-id="BaseProducts-Table-NoOperation"]'
    },
    content: {
      title: 'Изделия без тех. операций',
      description:
        'Количество изделий без технологических операций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Product"] [data-tour-id="BaseProducts-Table-Search"]'
    },
    content: {
      title: 'Поиск изделий',
      description:
        'Поиск по обозначению и наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Designation"]'
    },
    content: {
      title: 'Обозначение изделия',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description:
        'Артикул изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableProduct-Th-Name"]' },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия.'
    }
  },
  // --- ТАБЛИЦА СБОРОК ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Cbed"]' },
    content: {
      title: 'Таблица Сборок',
      description:
        'Таблица сборочных единиц.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseCbed-Table-Quantity"]'
    },
    content: {
      title: 'Количество сборок',
      description: 'Количество сборочных единиц, найденных с учетом фильтров.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseCbed-Table-NoOperation"]'
    },
    content: {
      title: 'Сборки без операций',
      description:
        'Количество сборочных единиц без операций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseCbed-Table-Search"]'
    },
    content: {
      title: 'Поиск сборок',
      description: 'Поиск по обозначению и наименованию сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Designation"]'
    },
    content: {
      title: 'Обозначение сборки',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableCbed-Th-Name"]' },
    content: {
      title: 'Наименование сборки',
      description: 'Наименование сборочной единицы.'
    }
  },
  // --- ТАБЛИЦА ДЕТАЛЕЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Detal"]' },
    content: {
      title: 'Таблица Деталей',
      description:
        'Таблица деталей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseDetal-Table-Quantity"]'
    },
    content: {
      title: 'Количество деталей',
      description: 'Количество деталей, найденных с учетом фильтров.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseDetal-Table-NoOperation"]'
    },
    content: {
      title: 'Детали без операций',
      description:
        'Количество деталей без операций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseDetal-Table-Search"]'
    },
    content: {
      title: 'Поиск деталей',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableDetal-Th-Designation"]'
    },
    content: {
      title: 'Обозначение детали',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableDetal-Th-Name"]' },
    content: {
      title: 'Наименование детали',
      description: 'Наименование детали.'
    }
  },
  // --- КНОПКИ ДЕЙСТВИЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Create"]' },
    content: {
      title: 'Кнопка Создать',
      description:
        'Создание новой карточки изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-CreateCopy"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создание новой карточки на основе выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Edit"]' },
    content: {
      title: 'Кнопка Редактировать',
      description: 'Открывает страницу редактирования выбранной сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Archive"]' },
    content: {
      title: 'Кнопка Архив',
      description:
        'Перенос выбранной позиции в архив.'
    }
  }
];
