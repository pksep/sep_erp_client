import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание тега
 * @type Modal
 */
export const modalTagTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalTag-Main"]' },
    content: {
      title: 'Создание тега',
      description:
        'В карточке создают тег, который можно назначать задачам проекта.'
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
      description: 'Закрывает окно без добавления тега.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTag-Save"]' },
    content: {
      title: 'Сохранить',
      description:
        'Добавляет тег в форму проекта. Тег становится доступен для задач после сохранения проекта.'
    }
  }
];
