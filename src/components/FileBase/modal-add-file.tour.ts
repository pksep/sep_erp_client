import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление документа
 * @type Modal
 */
export const modalAddFileTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddFile-Title"]' },
    content: {
      title: 'Добавление документа',
      description:
        'Здесь можно проверить выбранные файлы и задать их параметры перед загрузкой в базу файлов.'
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
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-FileHeading"]'
    },
    content: {
      title: 'Карточка файла',
      description:
        'У каждого выбранного файла свои параметры. Подсказки к ним показаны на первой карточке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-Remove"]'
    },
    content: {
      title: 'Удалить файл',
      description: 'Убирает файл из списка перед загрузкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-Preview"]'
    },
    content: {
      title: 'Предпросмотр файла',
      description:
        'Нажмите на изображение или PDF, чтобы открыть его в крупном виде.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-Name"]'
    },
    content: {
      title: 'Файл',
      description:
        'Укажите наименование без расширения. Если файл с таким именем уже есть, можно изменить имя или загрузить новую версию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-Type"]'
    },
    content: {
      title: 'Тип',
      description: 'Выберите тип документа, например «Медиа» или «Чертежи».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-Version"]'
    },
    content: {
      title: 'Версия',
      description:
        'Номер версии документа. При загрузке новой версии существующего файла он увеличивается автоматически.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-Primary"]'
    },
    content: {
      title: 'Главный',
      description:
        'Помечает файл как главный для отображения в связанных карточках.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-NewVersion"]'
    },
    content: {
      title: 'Новая версия',
      description:
        'Доступно для файла с совпадающим именем. При загрузке предыдущая версия переносится в архив, а её связи переходят к новой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddFile-FirstFile"] [data-tour-id="ModalAddFile-Note"]'
    },
    content: {
      title: 'Примечание',
      description: 'Описание файла или служебное примечание к нему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddFile-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без загрузки файлов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddFile-Button-ZagruzitVseFaily-3"]'
    },
    content: {
      title: 'Загрузить все файлы',
      description:
        'Загружает все файлы, оставшиеся в списке. За один раз можно загрузить до 40 файлов.'
    }
  }
];
