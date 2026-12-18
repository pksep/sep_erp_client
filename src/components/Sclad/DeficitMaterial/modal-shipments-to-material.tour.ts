import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отгрузки по материалу
 * @type Modal
 */
export const modalShipmentsToMaterialTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToMaterial-Main"]' },
    content: {
      title: 'Список заказов',
      description:
        'В карточке собраны заказы покупателей, для выполнения которых требуется выбранный материал.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToMaterial-Material"]' },
    content: {
      title: 'Материал',
      description:
        'Наименование материала, по которому показаны заказы. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToMaterial-OrdersTable"]'
    },
    content: {
      title: 'Заказы покупателей',
      description:
        'В таблице показаны заказы и даты плановой отгрузки. По нажатию на строку открывается карточка заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToMaterial-Column-Zakaza-1"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToMaterial-Column-DataZakaza-2"]'
    },
    content: {
      title: 'Дата Заказа',
      description: 'Дата оформления заказа покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToMaterial-Column-DataPlanOtgruzki-3"]'
    },
    content: {
      title: 'Дата план. отгрузки',
      description: 'Дата, на которую запланирована отгрузка заказа покупателю.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToMaterial-Column-KolVoIzdeliiNaZakaz-4"]'
    },
    content: {
      title: 'Кол-во Изделий на Заказ',
      description:
        'Количество выбранного материала, необходимое для выполнения заказа.'
    }
  }
];
