import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создать приход
 * @type Modal
 */
export const modalComingTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalComing-Main"]'
    },
    content: {
      title: 'Создать приход',
      description:
        'Выберите, откуда поступают позиции на склад. Откроется форма создания приходной накладной.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComing-Metalloworking"]'
    },
    content: {
      title: 'Металлообработка',
      description: 'Открывает создание прихода изготовленных деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComing-Assembly"]'
    },
    content: {
      title: 'Сборка',
      description: 'Открывает создание прихода собранных сущностей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComing-Provider"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Открывает создание прихода закупленных позиций от поставщика.'
    }
  }
];
