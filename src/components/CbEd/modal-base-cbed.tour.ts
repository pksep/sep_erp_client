import type { TourStep } from '@/stores/onboarding';

/**
 * @title База сборочных единиц
 * @type Modal
 */
export const modalBaseCbedTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseCbed-Main"]' },
    content: {
      title: 'База сборочных единиц',
      description: 'Основные элементы модального окна «База сборочных единиц».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы.'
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
        'Наименование сборочной единицы. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Name"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование сборочной единицы. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  }
];
