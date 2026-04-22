import { TourStep } from '@/stores/onboarding';

export const baseProductsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Main"]' },
    content: {
      title: 'База продукции',
      description:
        'База изделий, сборок и деталей. На этой странице можно увидеть первый уровень детей из спецификации. С этой страницы можно перейти к созданию и редактированию изделий, сборок и деталей, перенести их в архив.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Attention"]' },
    content: {
      title: 'Фильтр по отметке',
      description:
        'Оставляет только позиции с отметкой выделения в поиске. Это быстрый способ вернуться к карточкам, которые требуют проверки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Date"]' },
    content: {
      title: 'Сортировка по дате',
      description: 'Перестраивает список по дате создания карточек. Удобно, когда нужно найти недавно заведенные позиции или посмотреть старые.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Own"]' },
    content: {
      title: 'Показать мои',
      description: 'На этой странице кнопка есть в общей панели фильтров, но она отключена. База изделий здесь не фильтруется по текущему пользователю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Filter-Discontinued"]' },
    content: {
      title: 'Снято с производства',
      description:
        'Фильтрует позиции, которые помечены, как сняты с производства. Они остаются в базе для истории и связей, но обычно не участвуют в текущей работе.'
    }
  },
  // --- ТАБЛИЦА ИЗДЕЛИЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Product"]' },
    content: {
      title: 'Таблица Изделий',
      description:
        'Список изделий. Выберите изделие, чтобы увидеть связанные сборочные единицы и детали, а так же перейти к карточке изделия, его редактированию или архивации'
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
        'Сколько изделий сейчас найдено с учетом фильтров.'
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
        'Сколько изделий пока без производственного маршрута. Их стоит проверить: без операций такие позиции нельзя нормально планировать.'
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
        'Ищет изделие по части названия, артикула или обозначения. Удобно, когда список большой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Designation"]'
    },
    content: {
      title: 'Обозначение изделия',
      description: 'Код изделия. По нему удобно искать нужную карточку и не путать похожие изделия между собой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Article"]'
    },
    content: {
      title: 'Артикул изделия',
      description: 'Артикул изделия из карточки. Он помогает связать изделие с учетом, заказами и внешними обозначениями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableProduct-Th-Name"]' },
    content: {
      title: 'Наименование изделия',
      description: 'Название изделия. Обычно по клику открывается карточка, где можно посмотреть состав, операции и связанные данные.'
    }
  },
  // --- ТАБЛИЦА СБОРОК ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Table-Cbed"]' },
    content: {
      title: 'Таблица Сборок',
      description:
        'Список сборочных единиц. Выберите сборочные единицы, чтобы увидеть связанные детали, а так же перейти к карточке сборочной единицы, редактированию или архивации'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseCbed-Table-Quantity"]'
    },
    content: {
      title: 'Количество сборок',
      description: 'Сколько сборочных единиц сейчас найдено с учетом фильтров.'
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
        'Сколько сборочных единиц пока без операций. Перед планированием эти сборочные единицы лучше разобрать отдельно.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Cbed"] [data-tour-id="BaseCbed-Table-Search"]'
    },
    content: {
      title: 'Поиск сборок',
      description: 'Ищет сборочную единицу по части названия или обозначения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Designation"]'
    },
    content: {
      title: 'Обозначение сборки',
      description: 'Код сборочной единицы. Он помогает быстро найти нужную сборку и отличить ее от похожих.'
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
        'Список деталей. Выберите деталь, чтобы перейти к карточке детали, ее редактированию или архивации'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseDetal-Table-Quantity"]'
    },
    content: {
      title: 'Количество деталей',
      description: 'Сколько деталей сейчас найдено с учетом фильтров.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseDetal-Table-NoOperation"]'
    },
    content: {
      title: 'Детали без операций',
      description: 'Сколько деталей пока без операций. Перед планированием детали лучше разобрать отдельно.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BaseProducts-Table-Detal"] [data-tour-id="BaseDetal-Table-Search"]'
    },
    content: {
      title: 'Поиск деталей',
      description: 'Ищет деталь по части названия или обозначения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableDetal-Th-Designation"]'
    },
    content: {
      title: 'Обозначение детали',
      description: 'Код детали. По нему удобно искать нужную карточку и не путать похожие детали между собой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-TableDetal-Th-Name"]' },
    content: {
      title: 'Наименование детали',
      description: 'Название детали. Обычно по клику открывается карточка, где можно посмотреть состав, операции и связанные данные.'
    }
  },
  // --- КНОПКИ ДЕЙСТВИЙ ---
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Create"]' },
    content: {
      title: 'Кнопка Создать',
      description: 'Открывает создание новой карточки: изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-CreateCopy"]' },
    content: {
      title: 'Создать копированием',
      description:
        'Создает новую карточку на основе выбранной позиции. Удобно, когда новая позиция похожа на уже существующую.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Edit"]' },
    content: {
      title: 'Кнопка Редактировать',
      description:
        'Открывает страницу редактирования выбранной сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseProducts-Button-Archive"]' },
    content: {
      title: 'Кнопка Архив',
      description:
        'Переносит выбранную позицию в архив. Она пропадет из основного рабочего списка, но останется в базе для истории и связей.'
    }
  }
];
