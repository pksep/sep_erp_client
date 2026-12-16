import type { TourStep } from '@/stores/onboarding';

/**
 * @title Обрезка аватара
 * @type Modal
 */
export const modalCroppedAvatarTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalCroppedAvatar-Main"]' },
    content: {
      title: 'Изменение фото профиля',
      description:
        'Выберите, какая часть загруженного изображения будет видна на фото профиля.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCroppedAvatar-Cropper"]' },
    content: {
      title: 'Область обрезки',
      description:
        'Перетащите изображение, чтобы расположить нужную часть в области обрезки. Колесо мыши меняет масштаб.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCroppedAvatar-Scale"]' },
    content: {
      title: 'Масштаб',
      description: 'Переместите ползунок для изменения масштаба изображения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCroppedAvatar-ZoomOut"]' },
    content: {
      title: 'Уменьшить',
      description: 'Уменьшает масштаб изображения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCroppedAvatar-ZoomIn"]' },
    content: {
      title: 'Увеличить',
      description: 'Увеличивает масштаб изображения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCroppedAvatar-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно и отменяет выбор нового фото.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCroppedAvatar-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Применяет обрезку к фото в форме.'
    }
  }
];
