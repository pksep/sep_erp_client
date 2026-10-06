import type { TourStep } from '@/stores/onboarding';

/**
 * @title База деталей
 * @type Modal
 */
export const modalBaseDetalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseDetal-Main"]' },
    content: {
      title: 'База деталей',
      description: 'Основные элементы модального окна «База деталей».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Article"]'
    },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Name"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Name"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableDetal-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableDetal-Th-Name"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  }
];
