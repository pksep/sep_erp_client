import type { TourStep } from '@/stores/onboarding';

/**
 * @title Тег
 * @type Modal
 */
export const modalTagTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalTag-Main"]' },
    content: {
      title: 'Тег',
      description: 'Основные элементы модального окна «Тег».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Field-VvediteOpisanie-2"]' },
    content: {
      title: 'Введите описание',
      description: 'Поле «Введите описание».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Button-Sohranit-3"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Button-Udalit-4"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  }
];
