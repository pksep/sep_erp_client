import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalBaseInventary-Main"]';

/**
 * @title Техника и инвентарь
 * @type Modal
 */
export const modalBaseInventaryTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Техника и инвентарь',
      description:
        'В карточке выбирают инвентарь из справочника для привязки файла.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Фильтрует по типу сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableType-Search"]`
    },
    content: {
      title: 'Поиск типов',
      description: 'Поиск по наименованию типа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Фильтрует позиции по подтипу.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипов',
      description: 'Поиск по наименованию подтипа сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Title"]`
    },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description: 'Двойной щелчок по строке открывает карточку позиции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Search"]`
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
