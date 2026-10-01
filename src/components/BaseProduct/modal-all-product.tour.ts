import type { TourStep } from '@/stores/onboarding';

/**
 * @title Все изделия
 * @type Modal
 */
export const modalAllProductTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAllProduct-Main"]' },
    content: {
      title: 'Все изделия',
      description: 'Основные элементы модального окна «Все изделия».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAllProduct-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAllProduct-Button-Vybrat-2"]' },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableProduct-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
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
      description: 'Наименование детали'
    }
  }
];
