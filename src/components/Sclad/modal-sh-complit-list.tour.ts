import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список отгрузок
 * @type Modal
 */
export const modalShComplitListTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShComplitList-Main"]' },
    content: {
      title: 'Список отгрузок',
      description:
        'Здесь собраны оформленные отгрузки по выбранному заказу покупателя. В списке можно проверить даты и отгруженное количество.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComplitList-OrderNumber"]' },
    content: {
      title: '№ заказа',
      description: 'Номер заказа, по которому открыт список отгрузок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComplitList-ShipmentsTable"]' },
    content: {
      title: 'Отгрузки по заказу',
      description:
        'В каждой отгрузке перечислены вошедшие в неё заказы и количество по ним. Двойной щелчок по строке отгрузки открывает информацию о ней, а по строке заказа — карточку заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-Otgruzki-1"]'
    },
    content: {
      title: '№ отгрузки',
      description: 'Номер оформленной отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-DataOtgruzki-2"]'
    },
    content: {
      title: 'Дата отгрузки',
      description: 'Фактическая дата отгрузки покупателю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-OtgruzhennyeZakazy-3"]'
    },
    content: {
      title: 'Отгруженные заказы',
      description: 'Заказы, включённые в эту отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-Zakaza-4"]'
    },
    content: {
      title: '№ заказа',
      description: 'Номер заказа, включённого в отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-OtgruzhenoPoZakazu-5"]'
    },
    content: {
      title: 'Отгружено по заказу',
      description: 'Количество изделий по этому заказу в конкретной отгрузке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Button-Zakryt-1"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрывает список отгрузок.'
    }
  }
];
