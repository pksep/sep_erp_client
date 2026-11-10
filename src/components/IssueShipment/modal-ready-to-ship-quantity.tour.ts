import type { TourStep } from '@/stores/onboarding';

/**
 * @title Кол-во готовое к отгрузке
 * @type Modal
 */
export const modalReadyToShipQuantityTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalReadyToShipQuantity-Available"]'
    },
    content: {
      title: 'Доступно для выбора',
      description:
        'Остаток готового изделия за вычетом количества, назначенного другим ЗО, но не больше текущей потребности. Уже назначенное этому ЗО количество доступно для редактирования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalReadyToShipQuantity-Quantity"]'
    },
    content: {
      title: 'Выбранное кол-во',
      description:
        'Укажите целое количество от одной штуки до доступного количества.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalReadyToShipQuantity-Cancel"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без изменения выбранного количества.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalReadyToShipQuantity-Submit"]'
    },
    content: {
      title: 'Добавить',
      description:
        'Закрепляет выбранное количество за этим ЗО. При уменьшении остатка сначала сокращается готовое количество у наиболее новых по дате создания ЗО; при нуле статус готовности снимается.'
    }
  }
];
