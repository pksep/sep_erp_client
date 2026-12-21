import type { TourStep } from '@/stores/onboarding';

/**
 * @title Роли должности
 * @type Modal
 */
export const modalRolesTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Main"]' },
    content: {
      title: 'Должность',
      description:
        'В карточке можно создать должность или изменить её название и описание.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Field-NaprimerSlesar-1"]' },
    content: {
      title: 'Наименование',
      description:
        'Название должности, которое отображается в карточках сотрудников.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalRoles-Field-VvediteOpisanie-2"]'
    },
    content: {
      title: 'Описание роли',
      description: 'Описание должности или служебное примечание к ней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет должность и возвращает к списку должностей.'
    }
  }
];
