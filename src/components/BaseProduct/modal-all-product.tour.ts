import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalAllProduct-Main"]';
const productsSelector = `${modalSelector} [data-tour-id="ModalAllProduct-Products"]`;

/**
 * @title Все изделия
 * @type Modal
 */
export const modalAllProductTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Выбрать изделие',
      description: 'Выберите изделие, к которому нужно прикрепить файл.'
    }
  },
  {
    attachTo: { element: productsSelector },
    content: {
      title: 'Таблица изделий',
      description:
        'Нажмите на строку, чтобы выделить изделие. Повторный щелчок по строке снимает выбор.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-TableProduct-Th-Designation"]`
    },
    content: {
      title: 'Обозначение изделия',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-TableProduct-Th-Article"]`
    },
    content: {
      title: 'Артикул изделия',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-TableProduct-Th-Name"]`
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия.'
    }
  },
  {
    attachTo: {
      element: `${productsSelector} [data-tour-id="BaseProducts-Table-Search"]`
    },
    content: {
      title: 'Поиск изделий',
      description:
        'Поиск по обозначению, артикулу и наименованию изделия. Нажмите Enter, чтобы применить поиск.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAllProduct-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без подтверждения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAllProduct-Button-Vybrat-2"]`
    },
    content: {
      title: 'Выбрать',
      description: 'Подтверждает выбор изделия для прикрепления файла.'
    }
  }
];
