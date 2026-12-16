import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalBaseProductNew-Main"]';
const productsSelector = `${modalSelector} [data-tour-id="ModalBaseProductNew-Products"]`;
const assembliesSelector = `${modalSelector} [data-tour-id="ModalBaseProductNew-Assemblies"]`;
const partsSelector = `${modalSelector} [data-tour-id="ModalBaseProductNew-Parts"]`;
const selectedSelector = `${modalSelector} [data-tour-id="ModalBaseProductNew-Selected"]`;

/**
 * @title База продукции
 * @type Modal
 */
export const modalBaseProductNewTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'База продукции',
      description:
        'Выберите нужный объект в таблице. Один щелчок выделяет строку, двойной открывает краткую карточку.'
    }
  },
  {
    attachTo: { element: productsSelector },
    content: {
      title: 'Таблица изделий',
      description:
        'Выбор изделия ограничивает список сборочных единиц его составом.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-Table-Quantity"]`
    },
    content: {
      title: 'Количество изделий',
      description: 'Количество изделий, найденных с учётом фильтров.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-Table-NoOperation"]`
    },
    content: {
      title: 'Изделия без операций',
      description: 'Количество изделий без технологических операций.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-TableProduct-Th-Designation"]`
    },
    content: {
      title: 'Обозначение изделия',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-TableProduct-Th-Article"]`
    },
    content: {
      title: 'Артикул изделия',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-TableProduct-Th-Name"]`
    },
    content: {
      title: 'Наименование изделия',
      description:
        'Наименование изделия. Дважды нажмите на строку, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-Table-Search"]`
    },
    content: {
      title: 'Поиск изделий',
      description: 'Поиск по обозначению, артикулу и наименованию изделия.'
    }
  },
  {
    attachTo: { element: assembliesSelector },
    content: {
      title: 'Таблица сборочных единиц',
      description:
        'Выберите сборочную единицу из списка. Если выбрано изделие, здесь показаны сборки из его состава.'
    }
  },
  {
    attachTo: {
      element: `${assembliesSelector} [data-tour-id="BaseCbed-Table-Quantity"]`
    },
    content: {
      title: 'Количество сборок',
      description: 'Количество сборочных единиц, найденных с учётом фильтров.'
    }
  },
  {
    attachTo: {
      element: `${assembliesSelector} [data-tour-id="BaseCbed-Table-NoOperation"]`
    },
    content: {
      title: 'Сборки без операций',
      description: 'Количество сборочных единиц без операций.'
    }
  },
  {
    attachTo: {
      element: `${assembliesSelector} [data-tour-id="BaseProducts-TableCbed-Th-Designation"]`
    },
    content: {
      title: 'Обозначение сборочной единицы',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${assembliesSelector} [data-tour-id="BaseProducts-TableCbed-Th-Name"]`
    },
    content: {
      title: 'Наименование сборочной единицы',
      description: 'Наименование сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${assembliesSelector} [data-tour-id="BaseCbed-Table-Search"]`
    },
    content: {
      title: 'Поиск сборочных единиц',
      description: 'Поиск по обозначению и наименованию сборочной единицы.'
    }
  },
  {
    attachTo: { element: partsSelector },
    content: {
      title: 'Таблица деталей',
      description:
        'Выберите деталь из списка. Если выбрано изделие или сборочная единица, здесь показаны детали из их состава.'
    }
  },
  {
    attachTo: {
      element: `${partsSelector} [data-tour-id="BaseDetal-Table-Quantity"]`
    },
    content: {
      title: 'Количество деталей',
      description: 'Количество деталей, найденных с учётом фильтров.'
    }
  },
  {
    attachTo: {
      element: `${partsSelector} [data-tour-id="BaseDetal-Table-NoOperation"]`
    },
    content: {
      title: 'Детали без операций',
      description: 'Количество деталей без операций.'
    }
  },
  {
    attachTo: {
      element: `${partsSelector} [data-tour-id="BaseProducts-TableDetal-Th-Designation"]`
    },
    content: {
      title: 'Обозначение детали',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element: `${partsSelector} [data-tour-id="BaseProducts-TableDetal-Th-Name"]`
    },
    content: {
      title: 'Наименование детали',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element: `${partsSelector} [data-tour-id="BaseDetal-Table-Search"]`
    },
    content: {
      title: 'Поиск деталей',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseModal-AddToList"]`
    },
    content: {
      title: 'Добавить в список',
      description:
        'Верхняя кнопка «Добавить» переносит выделенную сущность в список выбранных объектов.'
    }
  },
  {
    attachTo: { element: selectedSelector },
    content: {
      title: 'Выбранные объекты',
      description:
        'Объекты, подготовленные к добавлению, сгруппированы по типу.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="ParentFilterTable-Designation"]`
    },
    content: {
      title: 'Обозначение выбранной сущности',
      description: 'Обозначение выбранной сущности.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="ParentFilterTable-Name"]`
    },
    content: {
      title: 'Наименование выбранной сущности',
      description: 'Наименование выбранной сущности.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="ParentFilterTable-Remove"]`
    },
    content: {
      title: 'Убрать из списка',
      description:
        'Нажмите значок удаления в строке, чтобы убрать сущность из списка выбранных.'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="BaseModal-Cancel"]` },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без подтверждения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseModal-Confirm"]`
    },
    content: {
      title: 'Добавить',
      description:
        'Нижняя кнопка «Добавить» подтверждает список выбранных объектов и закрывает окно.'
    }
  }
];
