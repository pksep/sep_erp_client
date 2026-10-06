import type { TourStep } from '@/stores/onboarding';

/**
 * @title Обрезка аватара
 * @type Modal
 */
export const modalCroppedAvatarTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalCroppedAvatar-Main"]' },
    content: {
      title: 'Обрезка аватара',
      description: 'Основные элементы модального окна «Обрезка аватара».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCroppedAvatar-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCroppedAvatar-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
