import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalBaseTool-Main"]';

/**
 * @title Инструмент/оснастка
 * @type Modal
 */
export const modalBaseToolTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Инструмент/оснастка',
      description:
        'Выберите позицию из справочника, чтобы привязать к ней файл. Найти нужную позицию можно по категории, типу, подтипу или наименованию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description: 'Фильтрует по отметке «Выделить в поиске».'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="Filter-Date"]` },
    content: {
      title: 'Сортировать по дате создания',
      description:
        'Сортирует позиции в таблице наименований по дате создания, начиная с самых новых.'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="Filter-Own"]` },
    content: {
      title: 'Показать мои',
      description:
        'Фильтрует по ответственному за позицию. В этом окне кнопка недоступна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-InstanceSwitch"]`
    },
    content: {
      title: 'Категория',
      description:
        'Фильтрует по категории. Выберите «Инструмент», «Оснастка» или «Мерительный инструмент». Вкладка «Все» показывает позиции из всех категорий.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Title"]`
    },
    content: {
      title: 'Тип (Инструмента или оснастки)',
      description:
        'Выберите тип, чтобы сузить список подтипов и позиций справочника.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Search"]`
    },
    content: {
      title: 'Поиск типов',
      description: 'Поиск по наименованию типа инструмента или оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Выберите подтип, чтобы найти позиции нужной группы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипов',
      description: 'Поиск по наименованию подтипа инструмента или оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Title"]`
    },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description:
        'Выберите нужную позицию в таблице. Двойной щелчок по строке открывает её карточку.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Search"]`
    },
    content: {
      title: 'Поиск инструмента и оснастки',
      description: 'Поиск по наименованию инструмента или оснастки.'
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
        'Выберите одну позицию и нажмите «Добавить», чтобы привязать к ней файл.'
    }
  }
];
