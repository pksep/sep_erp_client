import type { TourStep } from '@/stores/onboarding';

/**
 * @title База файлов
 * @type Modal
 */
export const modalBaseFilesTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Title"]' },
    content: {
      title: 'База файлов',
      description:
        'В этом окне выбирают документы из базы, чтобы прикрепить их к записи. Сначала добавьте отмеченные файлы в список «Выбранное», затем подтвердите выбор внизу окна.'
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
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Switch"]'
    },
    content: {
      title: 'Категории файлов',
      description:
        'Фильтрует по категории. Доступны «Все», «Архив», «Без связи» и «Без типа».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Dropdown"]'
    },
    content: {
      title: 'Тип файла',
      description: 'Фильтрует по типу документа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-Header"]'
    },
    content: {
      title: 'Список файлов',
      description:
        'Отметьте нужные файлы. Двойной щелчок по строке открывает карточку файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-SelectAll"]'
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Отметьте нужные строки. Флажок в заголовке выбирает все файлы текущего списка.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер файла в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-Type"]'
    },
    content: {
      title: 'Тип',
      description: 'Тип документа, заданный в его карточке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Имя файла с расширением.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-Date"]'
    },
    content: {
      title: 'Дата',
      description: 'Дата последнего изменения сведений о файле.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="BaseFile-Table-Description"]'
    },
    content: {
      title: 'Примечание',
      description: 'Описание файла или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBaseFiles-Library"] [data-tour-id="FileWindow-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить в выбранное',
      description: 'Переносит отмеченные файлы из базы в список «Выбранное».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-SelectedTable"]' },
    content: {
      title: 'Выбранные файлы',
      description:
        'Здесь можно проверить набор вложений перед подтверждением выбора.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер файла среди выбранных.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Column-Tip-2"]' },
    content: {
      title: 'Тип',
      description: 'Тип выбранного файла.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Column-Vybrannoe-3"]' },
    content: {
      title: 'Выбранное',
      description:
        'Имена файлов, которые будут прикреплены после подтверждения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-RemoveSelected"]' },
    content: {
      title: 'Убрать из выбранного',
      description:
        'Нажмите значок удаления в строке, чтобы убрать файл из списка выбранных.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Button-Dobavit-3"]' },
    content: {
      title: 'Добавить',
      description:
        'Подтверждает набор вложений и возвращает его в форму, из которой открыли базу файлов.'
    }
  }
];
