import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление/редактирование инструмента
 * @type Modal
 */
export const modalAddEditInstrumentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddEditInstrument-Main"]' },
    content: {
      title: 'Добавление/редактирование инструмента',
      description:
        'Основные элементы модального окна «Добавление/редактирование инструмента».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddEditInstrument-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddEditInstrument-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddEditInstrument-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
