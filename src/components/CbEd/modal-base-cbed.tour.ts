import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalBaseCbed-Main"]';
const productsSelector = `${modalSelector} [data-tour-id="ModalBaseCbed-Products"]`;
const assembliesSelector = `${modalSelector} [data-tour-id="ModalBaseCbed-Assemblies"]`;
const selectedSelector = `${modalSelector} [data-tour-id="BaseModal-SelectedList"]`;

/**
 * @title База сборочных единиц
 * @type Modal
 */
export const modalBaseCbedTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'База сборочных единиц',
      description:
        'В карточке выбирают сборочные единицы для спецификации или привязки файла. Выбор изделия ограничивает список сборками из его состава.'
    }
  },
  {
    attachTo: { element: productsSelector },
    content: {
      title: 'Таблица изделий',
      description:
        'Выбор изделия помогает найти сборочные единицы в его составе.'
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
        'Верхняя кнопка «Добавить» переносит выделенную сборочную единицу в список выбранных.'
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
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseModal-AddToList"]`
    },
    content: {
      title: 'Добавить в список',
      description:
        'Кнопка «Добавить» переносит выделенную сборочную единицу в список.'
    }
  },
  {
    attachTo: { element: selectedSelector },
    content: {
      title: 'Выбранные сборочные единицы',
      description:
        'Здесь собраны сборочные единицы, которые будут переданы при подтверждении для добавления в спецификацию или привязки файла. В списке можно изменить количество и доступную единицу измерения.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-designation"]`
    },
    content: {
      title: 'Обозначение выбранной сборочной единицы',
      description: 'Обозначение выбранной сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-name"]`
    },
    content: {
      title: 'Наименование выбранной сборочной единицы',
      description: 'Наименование выбранной сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-ez"]`
    },
    content: {
      title: 'ЕИ',
      description:
        'Единица измерения количества выбранной сборочной единицы. Если в строке есть список, единицу можно изменить.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-count"]`
    },
    content: {
      title: 'Количество',
      description:
        'Количество выбранной сборочной единицы в указанной единице измерения. Его можно изменить в строке.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-remove"]`
    },
    content: {
      title: 'Убрать из списка',
      description:
        'Значок удаления убирает сборочную единицу из списка выбранных.'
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
        'Нижняя кнопка «Добавить» подтверждает весь список выбранных сборочных единиц и закрывает окно.'
    }
  }
];
