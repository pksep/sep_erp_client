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
      description: 'Документы и примечание к приходу на склад.'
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
        'Документы, прикреплённые к накладной. Можно добавить файлы с компьютера или из библиотеки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="AttachFileComponent-Preview"]'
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
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер прикреплённого файла.'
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
        'Названия прикреплённых документов. Нажмите название или дважды нажмите строку, чтобы открыть карточку файла.'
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
        'Отметьте файлы для печати или открепления. Флажок в заголовке выбирает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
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
        'Перетащите файлы в эту область или выберите их на компьютере, чтобы прикрепить к документу. Доступно при редактировании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description:
        'Открывает библиотеку документов для выбора и прикрепления существующих файлов. Доступно при редактировании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WaybillTemplateModal-Main"] [data-tour-id="WaybillTemplateModal-Field-Pole1-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description:
        'Пояснения к накладной. Для сохранения изменений воспользуйтесь кнопкой внизу окна.'
    }
  }
];
