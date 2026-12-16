import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Карточка файла
 * @type Modal
 */
export const modalOpenFileTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Title"]' },
    content: {
      title: 'Карточка файла',
      description:
        'Здесь можно посмотреть, открыть, скачать или распечатать файл, проверить его сведения и узнать, к каким записям он прикреплён.'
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
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otkryt-1"]' },
    content: {
      title: 'Открыть',
      description: 'Открывает документ в новой вкладке браузера.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Skachat-2"]' },
    content: {
      title: 'Скачать',
      description: 'Сохраняет копию файла на устройство.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Pechat-3"]' },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printFile
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Preview"]' },
    content: {
      title: 'Предпросмотр файла',
      description:
        'Нажмите на область просмотра, чтобы открыть файл в крупном виде.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-FileName"]' },
    content: {
      title: 'Файл',
      description: 'Имя открытого файла с расширением.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-IstoriyaIzmenenii-4"]'
    },
    content: {
      title: 'История изменений',
      description: 'Открывает журнал действий с этим файлом.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Prinadlezhnost-5"]'
    },
    content: {
      title: 'Принадлежность',
      description: 'Показывает, к каким записям прикреплён файл.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Details"]' },
    content: {
      title: 'Детальная информация',
      description:
        'Здесь указаны тип, версия, признак главного файла, ответственный и примечание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Redaktirovat-7"]'
    },
    content: {
      title: 'Редактировать',
      description: 'Открывает форму изменения сведений о файле.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Field-VvediteNaimenovanie-2"]'
    },
    content: {
      title: 'Файл',
      description: 'Укажите новое наименование без расширения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа, например «Медиа» или «Чертежи».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Version"]' },
    content: {
      title: 'Версия',
      description:
        'Номер версии файла. В режиме редактирования можно оставить номер или увеличить его.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Primary"]' },
    content: {
      title: 'Главный',
      description: 'Показывает, выбран ли файл главным для связанных карточек.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Responsible"]' },
    content: {
      title: 'Ответственный',
      description:
        'Сотрудник, ответственный за файл. В режиме редактирования можно назначить другого сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Note"]' },
    content: {
      title: 'Примечание',
      description: 'Описание файла или служебное примечание к нему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otmena-8"]' },
    content: {
      title: 'Отмена',
      description: 'Отменяет правки и возвращает карточку к просмотру сведений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Sohranit-9"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменённые сведения и закрывает карточку файла.'
    }
  }
];
