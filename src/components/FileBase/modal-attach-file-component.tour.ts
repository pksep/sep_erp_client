import type { TourStep } from '@/stores/onboarding';

/**
 * @title Библиотека документов
 * @type Modal
 */
export const modalAttachFileComponentTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalAttachFileComponent-Main"]'
    },
    content: {
      title: 'Библиотека документов',
      description:
        'Библиотека документов, прикреплённых к выбранной позиции. Здесь можно просматривать файлы, открывать их карточки и печатать отмеченные документы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="AttachFileComponent-Preview"]'
    },
    content: {
      title: 'Предпросмотр файлов',
      description:
        'Позволяет просмотреть прикреплённые файлы. Нажмите строку в таблице, чтобы перейти к её файлу в области просмотра.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер прикреплённого файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description:
        'Названия прикреплённых документов. Нажмите название или дважды нажмите строку, чтобы открыть карточку файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Отметьте файлы для печати или открепления. Флажок в заголовке выбирает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать файлов',
      description:
        'Печатает отмеченные файлы. Для печати доступны изображения и PDF.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Button-Udalit-2"]'
    },
    content: {
      title: 'В архив',
      description:
        'Убирает отмеченные файлы из списка прикреплённых документов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузка файлов',
      description:
        'Перетащите файлы в эту область или выберите их на компьютере, чтобы прикрепить к документу. Доступно при редактировании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description:
        'Открывает библиотеку документов для выбора и прикрепления существующих файлов. Доступно при редактировании.'
    }
  }
];
