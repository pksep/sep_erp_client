import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalBaseDetal-Main"]';
const productsSelector = `${modalSelector} [data-tour-id="ModalBaseDetal-Products"]`;
const assembliesSelector = `${modalSelector} [data-tour-id="ModalBaseDetal-Assemblies"]`;
const partsSelector = `${modalSelector} [data-tour-id="ModalBaseDetal-Parts"]`;
const selectedSelector = `${modalSelector} [data-tour-id="BaseModal-SelectedList"]`;

/**
 * @title База деталей
 * @type Modal
 */
export const modalBaseDetalTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'База деталей',
      description:
        'Выберите детали для добавления в спецификацию или привязки файла. Чтобы найти деталь по составу, выберите изделие или сборочную единицу.'
    }
  },
  {
    attachTo: { element: productsSelector },
    content: {
      title: 'Таблица изделий',
      description:
        'Выбор изделия помогает найти связанные с ним сборочные единицы и детали.'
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
      description: 'Наименование изделия.'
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
        'Выберите сборочную единицу, чтобы найти детали в её составе.'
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
        'Выделите нужную деталь и нажмите верхнюю кнопку «Добавить», чтобы перенести её в список выбранных деталей.'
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
        'Кнопка «Добавить» переносит выделенную деталь в список. Повторите для каждой нужной детали.'
    }
  },
  {
    attachTo: { element: selectedSelector },
    content: {
      title: 'Выбранные детали',
      description:
        'Здесь собраны детали, которые будут переданы при подтверждении для добавления в спецификацию или привязки файла. В списке можно изменить количество и доступную единицу измерения.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-designation"]`
    },
    content: {
      title: 'Обозначение выбранной детали',
      description: 'Обозначение выбранной детали.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-name"]`
    },
    content: {
      title: 'Наименование выбранной детали',
      description: 'Наименование выбранной детали.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-ez"]`
    },
    content: {
      title: 'ЕИ',
      description:
        'Единица измерения количества выбранной детали. Если в строке есть список, единицу можно изменить.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-count"]`
    },
    content: {
      title: 'Количество',
      description:
        'Количество выбранной детали в указанной единице измерения. Его можно изменить в строке.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-remove"]`
    },
    content: {
      title: 'Убрать из списка',
      description:
        'Нажмите значок удаления в строке, чтобы убрать деталь из списка выбранных.'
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
        'Нижняя кнопка «Добавить» подтверждает весь список выбранных деталей и закрывает окно.'
    }
  }
];
