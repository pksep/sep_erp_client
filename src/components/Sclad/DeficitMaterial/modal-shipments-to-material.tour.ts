import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отгрузки по материалу
 * @type Modal
 */
export const modalShipmentsToMaterialTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToMaterial-Main"]' },
    content: {
      title: 'Отгрузки по материалу',
      description: 'Основные элементы модального окна «Отгрузки по материалу».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToMaterial-Column-Zakaza-1"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToMaterial-Column-DataZakaza-2"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToMaterial-Column-DataPlanOtgruzki-3"]'
    },
    content: {
      title: 'Дата план. отгрузки',
      description: 'Дата план. отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToMaterial-Column-KolVoIzdeliiNaZakaz-4"]'
    },
    content: {
      title: 'Кол-во Изделий на Заказ',
      description: 'Необходимое количество сущностей на заказ.'
    }
  }
];
