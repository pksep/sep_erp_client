import type { TourStep } from '@/stores/onboarding';

/**
 * @title Доска проекта
 * @type Modal
 */
export const modalBoardTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBoard-Main"]' },
    content: {
      title: 'Доска проекта',
      description: 'Основные элементы модального окна «Доска проекта».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBoard-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBoard-MembersFilter"]' },
    content: {
      title: 'Участники доски',
      description:
        'Выберите участников из состава проекта. Для новой доски по умолчанию выбраны все участники проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBoard-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBoard-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBoard-Button-Udalit-3"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  }
];
