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
        'В окне выбирается оборудование для технологической операции, размещения на планировке производства или привязки файла.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalBaseEquipment-FilterAttention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description:
        'Фильтрует по флажку «Выделить в поиске». В списке остаются только отмеченные единицы оборудования.'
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
        'Фильтрует по оборудованию, за которое отвечает текущий пользователь.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseEquipment-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description:
        'Фильтрует по типу оборудования. Выбранный тип ограничивает список подтипов.'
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
      description: 'Фильтрует по подтипу оборудования.'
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
      description: 'Двойной щелчок по строке открывает карточку оборудования.'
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
        'Кнопка «Добавить» рядом с таблицами переносит выделенную позицию в список выбранного оборудования.'
    }
  },
  {
    attachTo: { element: selectedSelector },
    content: {
      title: 'Выбранное оборудование',
      description:
        'Оборудование, подготовленное к добавлению в технологическую операцию.'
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
      description: 'Значок удаления убирает позицию из списка выбранных.'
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
        'Подтверждает список выбранного оборудования и закрывает окно. Для одной позиции достаточно выделения строки.'
    }
  }
];
