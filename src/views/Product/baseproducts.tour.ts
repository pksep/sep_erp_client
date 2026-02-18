import { TourStep } from '@/stores/onboarding';

export const baseProductsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Main"]' },
    content: {
      title: 'База продукции',
      description:
        'Добро пожаловать в базу изделий, сборок и деталей. Здесь хранится вся информация о вашей продукции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Filter-Attention"]' },
    content: {
      title: 'Фильтр по отметке',
      description:
        'Показывает только те элементы, на которые стоит обратить внимание.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Filter-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description: 'Упорядочивает список по дате создания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Filter-Own"]' },
    content: {
      title: 'Показать мои',
      description: 'Оставляет в списке только те элементы, которые создали вы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Filter-Discontinued"]' },
    content: {
      title: 'Снято с производства',
      description:
        'Позволяет увидеть архивные позиции, которые больше не производятся.'
    }
  },
  // --- ТАБЛИЦА ИЗДЕЛИЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Product"]' },
    content: {
      title: 'Таблица Изделий',
      description:
        'В этом списке отображаются готовые изделия. Кликните на строку, чтобы увидеть подчиненные сборочные единицы и детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Product"] [data-tour-id="BaseProducts-Table-Quantity"]'
    },
    content: {
      title: 'Количество изделий',
      description:
        'Общее число изделий в базе, соответствующих текущим фильтрам.'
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
        'Количество изделий, для которых еще не заполнены технологические операции.'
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
        'Введите часть названия или обозначения изделия для быстрого поиска.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Designation"]'
    },
    content: {
      title: 'Обозначение изделия',
      description: 'Уникальный код или чертежный номер изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description: 'Заводской артикул позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableProduct-Th-Name"]' },
    content: {
      title: 'Наименование изделия',
      description: 'Полное торговое или техническое наименование.'
    }
  },
  // --- ТАБЛИЦА СБОРОК ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Cbed"]' },
    content: {
      title: 'Таблица Сборок',
      description:
        'Здесь отображаются сборочные единицы (СБ), входящие в состав выбранного изделия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseProducts-Table-Quantity"]'
    },
    content: {
      title: 'Количество сборок',
      description: 'Общее число найденных сборочных единиц.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseProducts-Table-NoOperation"]'
    },
    content: {
      title: 'Сборки без операций',
      description:
        'Число сборок, требующих заполнения технологических операций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseProducts-Table-Search"]'
    },
    content: {
      title: 'Поиск сборок',
      description: 'Поиск конкретной сборочной единицы по тексту.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Designation"]'
    },
    content: {
      title: 'Обозначение сборки',
      description: 'Чертежный шифр сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableCbed-Th-Name"]' },
    content: {
      title: 'Наименование сборки',
      description: 'Название сборочной единицы.'
    }
  },
  // --- ТАБЛИЦА ДЕТАЛЕЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Detal"]' },
    content: {
      title: 'Таблица Деталей',
      description:
        'В этом списке представлены отдельные детали, входящие в изделия или сборки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseProducts-Table-Quantity"]'
    },
    content: {
      title: 'Количество деталей',
      description: 'Общее число зарегистрированных деталей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseProducts-Table-NoOperation"]'
    },
    content: {
      title: 'Детали без операций',
      description: 'Число деталей, для которых не прописан техпроцесс.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseProducts-Table-Search"]'
    },
    content: {
      title: 'Поиск деталей',
      description: 'Удобный поиск по справочнику деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableDetal-Th-Designation"]'
    },
    content: {
      title: 'Обозначение детали',
      description: 'Уникальный номер или шифр детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableDetal-Th-Name"]' },
    content: {
      title: 'Наименование детали',
      description: 'Техническое название детали.'
    }
  },
  // --- КНОПКИ ДЕЙСТВИЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Create"]' },
    content: {
      title: 'Кнопка Создать',
      description: 'Позволяет добавить новое изделие, сборку или деталь в базу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-CreateCopy"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создает точную копию выбранного элемента для быстрого редактирования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Edit"]' },
    content: {
      title: 'Кнопка Редактировать',
      description:
        'Открывает форму редактирования параметров выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Archive"]' },
    content: {
      title: 'Кнопка Архив',
      description:
        'Переносит выбранный элемент в архив (скрывает из основного списка).'
    }
  }
];
