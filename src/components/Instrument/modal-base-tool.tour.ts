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
        'В окне выбирается позиция справочника для привязки файла. Позиции доступны по категории, типу, подтипу и наименованию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description:
        'Фильтрует по флажку «Выделить в поиске». В списке остаются только отмеченные инструменты и оснастка.'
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
        'Фильтрует по категории «Инструмент», «Оснастка» или «Мерительный инструмент». Вкладка «Все» показывает позиции из всех категорий.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Title"]`
    },
    content: {
      title: 'Тип (Инструмента или оснастки)',
      description:
        'Фильтрует по типу сущности. Выбранный тип ограничивает список подтипов.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableType-Search"]`
    },
    content: {
      title: 'Поиск типов',
      description: 'Поиск по наименованию типа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует позиции по подтипу.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипов',
      description: 'Поиск по наименованию подтипа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Title"]`
    },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description: 'Двойной щелчок по строке открывает карточку позиции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseTools-TableInstrument-Search"]`
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по наименованию сущности.'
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
      description: 'Привязывает файл к одной выбранной позиции.'
    }
  }
];
