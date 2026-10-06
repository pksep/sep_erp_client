import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление/редактирование техники и инвентаря
 * @type Modal
 */
export const modalAddEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddEdit-Main"]' },
    content: {
      title: 'Добавление/редактирование техники и инвентаря',
      description:
        'Основные элементы модального окна «Добавление/редактирование техники и инвентаря».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddEdit-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddEdit-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddEdit-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
