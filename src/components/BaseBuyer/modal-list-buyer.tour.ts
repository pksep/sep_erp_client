import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список покупателей
 * @type Modal
 */
export const modalListBuyerTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListBuyer-Main"]' },
    content: {
      title: 'Список покупателей',
      description: 'Основные элементы модального окна «Список покупателей».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListBuyer-Filter-PoTipu-1"]' },
    content: {
      title: 'По типу:',
      description: 'Фильтрация данных по значению «По типу:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListBuyer-Filter-PoOsobennostyam-2"]'
    },
    content: {
      title: 'По особенностям:',
      description: 'Фильтрация данных по значению «По особенностям:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListBuyer-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListBuyer-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
