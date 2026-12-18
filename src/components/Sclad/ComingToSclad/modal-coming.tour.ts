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
        'В карточке выбирают источник поступления на склад для создания приходной накладной.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComing-Metalloworking"]'
    },
    content: {
      title: 'Металлообработка',
      description:
        'Открывает форму создания приходной накладной на изготовленные детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComing-Assembly"]'
    },
    content: {
      title: 'Сборка',
      description:
        'Открывает форму создания приходной накладной на собранные позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComing-Provider"]'
    },
    content: {
      title: 'Поставщик',
      description: 'Открывает форму создания приходной накладной от поставщика.'
    }
  }
];
