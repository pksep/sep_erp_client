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
        'Выберите позицию из справочника непроизводственной техники и инвентаря, чтобы привязать к ней файл.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableType-Title"]`
    },
    content: {
      title: 'Тип',
      description: 'Выберите тип, чтобы сузить список подтипов и позиций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableType-Search"]`
    },
    content: {
      title: 'Поиск типов',
      description: 'Поиск по наименованию типа техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Title"]`
    },
    content: {
      title: 'Подтип',
      description: 'Выберите подтип, чтобы найти позиции нужной группы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableSubtype-Search"]`
    },
    content: {
      title: 'Поиск подтипов',
      description: 'Поиск по наименованию подтипа техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Title"]`
    },
    content: {
      title: 'Наименование (Марка/Типоразмер)',
      description:
        'Выберите нужную позицию в таблице. Двойной щелчок по строке открывает её карточку.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BaseInventary-TableEntity-Search"]`
    },
    content: {
      title: 'Поиск техники и инвентаря',
      description: 'Поиск по наименованию техники или инвентаря.'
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
