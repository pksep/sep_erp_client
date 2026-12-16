import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Библиотека документов
 * @type Modal
 */
export const modalAttachFileComponentTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAttachFileComponent-Title"]' },
    content: {
      title: 'Библиотека документов',
      description:
        'Здесь собраны прикреплённые файлы. Можно открыть карточку вложения или распечатать выбранные изображения и PDF.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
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
        'Показывает выбранное вложение. Используйте стрелки, чтобы переключаться между файлами.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-List"]'
    },
    content: {
      title: 'Список вложений',
      description:
        'В таблице перечислены прикреплённые файлы. Нажмите на имя файла, чтобы открыть его карточку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description: 'Имя прикреплённого файла с расширением.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-SelectAll"]'
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Отметьте вложения для печати или открепления. Флажок в заголовке выбирает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать файлов',
      description: tourActionDescriptions.printSelectedFiles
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
        'Убирает отмеченные файлы из списка вложений. Файлы остаются в базе.'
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
        'Нажмите на область загрузки или перетащите в неё файлы с компьютера, чтобы приложить их.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для выбора вложений.'
    }
  }
];
