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
      description: 'Основные элементы модального окна «Список отгрузок».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-Otgruzki-1"]'
    },
    content: {
      title: '№ отгрузки',
      description: '№ отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-DataOtgruzki-2"]'
    },
    content: {
      title: 'Дата отгрузки',
      description: 'Дата отгрузки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-OtgruzhennyeZakazy-3"]'
    },
    content: {
      title: 'Отгруженные заказы',
      description: 'Отгруженные заказы для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-Zakaza-4"]'
    },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Column-OtgruzhenoPoZakazu-5"]'
    },
    content: {
      title: 'Отгружено по заказу',
      description: 'Отгружено по заказу для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComplitList-Button-Zakryt-1"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрытие окна.'
    }
  }
];
