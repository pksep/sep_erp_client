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
        'В окне выбирается материал для заготовки, спецификации или привязки файла. Позиции доступны по типу, подтипу и наименованию.'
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
        'Фильтрует по профилю заготовки или категории материала. Выбор ограничивает список подтипов.'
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
        'Фильтрует позиции по подтипу материала или материала заготовки.'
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
      description: 'Двойной щелчок по строке открывает карточку материала.'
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
        'Кнопка «Добавить» переносит выделенную позицию в список выбранных материалов.'
    }
  },
  {
    attachTo: { element: selectedSelector },
    content: {
      title: 'Выбранные материалы',
      description:
        'В списке выбранных позиций доступны обозначение, количество и, при наличии выбора, единица измерения.'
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
        'Единица измерения количества. При наличии выпадающего списка единицу можно изменить.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-count"]`
    },
    content: {
      title: 'Количество',
      description: 'Количество материала в выбранной единице измерения.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-remove"]`
    },
    content: {
      title: 'Убрать из списка',
      description:
        'Значок удаления убирает позицию из списка выбранных материалов.'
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
        'Подтверждает список выбранных материалов и закрывает окно. Для одного материала достаточно выделения строки.'
    }
  }
];
