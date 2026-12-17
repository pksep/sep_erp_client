import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование тега
 * @type Modal
 */
export const modalTagEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalTag-Main"]' },
    content: {
      title: 'Редактирование тега',
      description:
        'В этой форме можно изменить название, цвет и описание тега или убрать его из проекта.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Name"]' },
    content: {
      title: 'Название',
      description: 'Название тега, которое отображается в задачах и фильтрах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Color"]' },
    content: {
      title: 'Цвет',
      description: 'Цвет, которым тег выделяется на карточках задач.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Description"]' },
    content: {
      title: 'Описание',
      description: 'Пояснение, для каких задач используется тег.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Save"]' },
    content: {
      title: 'Сохранить',
      description:
        'Обновляет тег в форме проекта. Изменения применяются после сохранения проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Archive"]' },
    content: {
      title: 'В Архив',
      description:
        'Убирает тег из списка после подтверждения. Изменение применяется при сохранении проекта.'
    }
  }
];
