import type { TourStep } from '@/stores/onboarding';

/**
 * @title База продукции
 * @type Modal
 */
export const modalBaseProductNewTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseProductNew-Main"]' },
    content: {
      title: 'База продукции',
      description: 'Основные элементы модального окна «База продукции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalBaseProductNew-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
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
      description: 'Имя файла или документа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableCbed-Th-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Имя файла или документа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableDetal-Th-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseProducts-TableDetal-Th-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Имя файла или документа.'
    }
  }
];
