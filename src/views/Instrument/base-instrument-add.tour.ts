import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание инструмента и оснастки
 * @type Страница
 */
export const baseInstrumentAddTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseInstrumentAdd-Main"]' },
    content: {
      title: 'Создание инструмента и оснастки',
      description:
        'Страница для заполнения данных сущности, выбора типа и подтипа, параметров, поставщиков, описания и файлов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Button-Prinadlezhnost-1"]'
    },
    content: {
      title: 'Принадлежность',
      description:
        'После создания сущности открывает список объектов, в которых она используется.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description:
        'История показывает изменения данных после создания сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Checkbox-VydelitVPoiske-1"]'
    },
    content: {
      title: 'Выделить в поиске',
      description: 'Отметка выделяет сущность в списках и результатах поиска.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Type-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Тип сущности',
      description:
        'Тип создаваемой позиции определяет доступный список подтипов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Type-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Subtype-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Подтип сущности',
      description: 'Подтип сущности. Обязательное поле для сохранения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Subtype-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Button-Izmenit-3"]'
    },
    content: {
      title: 'Изменить тип и подтип',
      description: 'Позволяет изменить выбранный тип и подтип сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorInstrument-Parameters"]' },
    content: {
      title: 'Параметры',
      description:
        'Блок для выбора ответственного, срока поставки, среднего потребления и минимального остатка на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Filter-Otvetstvennyi-1"]'
    },
    content: {
      title: 'Ответственный',
      description:
        'Сотрудник, ответственный за сущность. Поле можно оставить без выбранного сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Field-SrokPostavki-2"]'
    },
    content: {
      title: 'Срок поставки',
      description: 'Срок поставки сущности в днях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Field-SrednemesyachnoePotreblenie-3"]'
    },
    content: {
      title: 'Среднемесячное потребление',
      description: 'Среднемесячное потребление сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Field-MinimalnyiOstatok-4"]'
    },
    content: {
      title: 'Минимальный остаток на складе',
      description: 'Минимальный остаток сущности на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Providers-Column-Inn-1"]'
    },
    content: {
      title: 'ИНН поставщика',
      description: 'В столбце отображается ИНН каждого привязанного поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Providers-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование поставщика',
      description:
        'В столбце отображается наименование каждого привязанного поставщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Providers-Column-Udalit-3"]'
    },
    content: {
      title: 'Удаление поставщика',
      description: 'Убирает поставщика из списка связанных с сущностью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Providers-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить поставщика',
      description: 'Открывает базу компаний для выбора поставщиков сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Field-VvediteOpisaniePrimechanie-2"]'
    },
    content: {
      title: 'Описание и примечание',
      description: 'Описание сущности или служебное примечание к ней.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorInstrument-Media"]' },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: 'Номер файла',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Faily-2"]' },
    content: {
      title: 'Файлы',
      description: 'Наименования файлов, прикреплённых к сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Stolbec3-3"]' },
    content: {
      title: 'Выбор файлов',
      description: 'Флажки отмечают вложения для печати или открепления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать файлов',
      description: tourActionDescriptions.printSelectedFiles
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'В архив',
      description: 'Открепляет выбранные файлы от создаваемой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузка файлов',
      description: 'Добавляет файл с компьютера к сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для привязки документов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Возвращает в справочник без сохранения введённых данных.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Создаёт сущность после заполнения обязательных полей и открывает страницу редактирования.'
    }
  }
];
