import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalBaseEquipment-Main"]';
const selectedSelector = `${modalSelector} [data-tour-id="BaseModal-SelectedList"]`;

/**
 * @title Оборудование
 * @type Modal
 */
export const modalBaseEquipmentTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Оборудование',
      description:
        'Выберите оборудование из справочника для технологической операции, размещения на планировке производства или привязки файла.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalBaseEquipment-FilterAttention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description: 'Фильтрует по отметке «Выделить в поиске».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalBaseEquipment-SortDate"]`
    },
    content: {
      title: 'Сортировать по дате создания',
      description:
        'Сортирует позиции в таблице наименований по дате создания, начиная с самых новых.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalBaseEquipment-FilterOwn"]`
    },
    content: {
      title: 'Показать мои',
      description:
        'Фильтрует по ответственному. Остаётся оборудование, за которое отвечаете вы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Выберите тип, чтобы сузить список подтипов и оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableType-Search"]`
    },
    content: {
      title: 'Поиск типов',
      description: 'Поиск по наименованию типа оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Выберите подтип, чтобы найти оборудование нужной группы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипов',
      description: 'Поиск по наименованию подтипа оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableEntity-Title"]`
    },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description:
        'Выберите нужное оборудование в таблице. Двойной щелчок по строке открывает его карточку.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableEntity-Search"]`
    },
    content: {
      title: 'Поиск оборудования',
      description: 'Поиск по наименованию оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseModal-AddToList"]`
    },
    content: {
      title: 'Добавить в список',
      description:
        'Кнопка «Добавить» рядом с таблицами переносит выделенную позицию в список выбранного оборудования. Повторите для каждой нужной позиции.'
    }
  },
  {
    attachTo: { element: selectedSelector },
    content: {
      title: 'Выбранное оборудование',
      description:
        'Проверьте список оборудования, которое будет добавлено к технологической операции после подтверждения.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-name"]`
    },
    content: {
      title: 'Наименование выбранного оборудования',
      description: 'Наименование позиции, добавленной в список.'
    }
  },
  {
    attachTo: {
      element: `${selectedSelector} [data-tour-id="BaseModal-Selected-remove"]`
    },
    content: {
      title: 'Убрать из списка',
      description: 'Нажмите значок удаления в строке, чтобы убрать позицию.'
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
        'Кнопка «Добавить» внизу окна подтверждает выбор и закрывает окно. Если нужно одно оборудование, выделите строку и сразу нажмите эту кнопку.'
    }
  }
];
