import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление/редактирование оборудования
 * @type Modal
 */
export const modalAddEditEquipmentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddEditEquipment-Main"]' },
    content: {
      title: 'Добавление/редактирование оборудования',
      description:
        'Основные элементы модального окна «Добавление/редактирование оборудования».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddEditEquipment-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddEditEquipment-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddEditEquipment-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
