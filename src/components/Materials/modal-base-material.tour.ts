import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalBaseMaterial-Main"]';
const selectedSelector = `${modalSelector} [data-tour-id="BaseModal-SelectedList"]`;

/**
 * @title Материал
 * @type Modal
 */
export const modalBaseMaterialTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Материал',
      description:
        'Здесь можно выбрать материал для заготовки, добавить позиции в спецификацию или привязать файл к материалу. Найдите нужную позицию по типу, подтипу или наименованию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-InstanceSwitch"]`
    },
    content: {
      title: 'Категория',
      description:
        'Фильтрует по категории: «Материалы для деталей», «Покупные детали» или «Расходные материалы». Вкладка «Все» показывает позиции из всех категорий.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description:
        'Выберите тип профиля заготовки или категорию, чтобы сузить список подтипов и позиций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableType-Search"]`
    },
    content: {
      title: 'Поиск типов',
      description: 'Поиск по наименованию типа.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description:
        'Выберите материал или материал заготовки, чтобы найти позиции нужного подтипа.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипов',
      description: 'Поиск по наименованию подтипа.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableMaterial-Title"]`
    },
    content: {
      title: 'Наименование (Марка / типоразмер)',
      description:
        'Выделите нужную позицию в таблице. Двойной щелчок по строке открывает карточку материала.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseMaterials-TableMaterial-Search"]`
    },
    content: {
      title: 'Поиск материалов',
      description:
        'Поиск по наименованию или алиасу материала. Совпавший алиас отображается под наименованием.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseModal-AddToList"]`
    },
    content: {
      title: 'Добавить в список',
      description:
        'Кнопка «Добавить» переносит выделенную позицию в список выбранных материалов. Повторите для каждой нужной позиции.'
    }
  },
  {
    attachTo: { element: selectedSelector },
    content: {
      title: 'Выбранные материалы',
      description:
        'Проверьте список перед подтверждением. В строках можно уточнить обозначение и количество, а при наличии выбора — единицу измерения.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-designation"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение материала можно ввести или изменить в строке.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-name"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование выбранного материала.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-ez"]`
    },
    content: {
      title: 'ЕИ',
      description:
        'Единица измерения количества. Если в строке есть выпадающий список, выберите нужную единицу.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-count"]`
    },
    content: {
      title: 'Количество',
      description:
        'Укажите нужное количество материала в выбранной единице измерения.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-remove"]`
    },
    content: {
      title: 'Убрать из списка',
      description:
        'Нажмите значок удаления в строке, чтобы убрать позицию из выбранных материалов.'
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
        'Нижняя кнопка «Добавить» подтверждает выбор и закрывает окно. Если нужен один материал, выделите строку и сразу нажмите эту кнопку.'
    }
  }
];
