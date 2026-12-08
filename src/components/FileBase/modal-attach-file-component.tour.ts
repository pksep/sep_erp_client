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
        'Изображения, документы и другие вложения, связанные с сущностью.'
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
        'Изображения, документы и другие вложения сущности. Стрелки переключают файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№ файла',
      description: 'Порядковый номер файла в списке вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description: 'Нажмите на имя файла, чтобы открыть его.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Выбор файлов',
      description: 'Отметьте все файлы или отдельные вложения для печати.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать файлов',
      description: 'Отправьте выбранные изображения или PDF-файлы на печать.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="TableDocument-Button-Udalit-2"]'
    },
    content: {
      title: 'В архив',
      description: 'Исключите выбранные вложения из записи сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузка файлов',
      description: 'Добавляет файл с компьютера к сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachFileComponent-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для привязки документов.'
    }
  }
];
