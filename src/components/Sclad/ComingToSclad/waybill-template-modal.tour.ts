import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Накладная
 * @type Modal
 */
export const waybillTemplateModalTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="WaybillTemplateModal-Main"]'
    },
    content: {
      title: 'Накладная',
      description:
        'В карточке накладной показаны сведения о приходе на склад, вложения и примечание.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="WaybillTemplateModal-Documents"]'
    },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="AttachFileComponent-Preview"]'
    },
    content: {
      title: 'Предпросмотр файлов',
      description: 'Показывает файл, выбранный в таблице вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description:
        'Названия прикреплённых документов. По названию или двойному нажатию на строку открывается карточка файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Флажки отмечают файлы для печати или открепления. Флажок в заголовке отмечает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printSelectedFiles
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="TableDocument-Button-Udalit-2"]'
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
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузка файлов',
      description:
        'Прикрепляет файлы, перенесённые в область или выбранные на устройстве.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для выбора вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="WaybillTemplateModal-Field-Pole1-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание накладной или служебное примечание к ней.'
    }
  }
];
