import type { TourStep } from '@/stores/onboarding';

/**
 * @title Роли должности
 * @type Modal
 */
export const modalRolesTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Main"]' },
    content: {
      title: 'Роли должности',
      description: 'Основные элементы модального окна «Роли должности».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Field-NaprimerSlesar-1"]' },
    content: {
      title: 'Например: Слесарь',
      description: 'Поле «Например: Слесарь».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalRoles-Field-VvediteOpisanie-2"]'
    },
    content: {
      title: 'Введите описание',
      description: 'Поле «Введите описание».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
