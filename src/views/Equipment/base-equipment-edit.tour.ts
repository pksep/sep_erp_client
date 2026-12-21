import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование оборудования
 * @type Страница
 */
export const baseEquipmentEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseEquipmentEdit-Main"]' },
    content: {
      title: 'Редактирование оборудования',
      description:
        'Страница для редактирования основных данных оборудования, типа и подтипа, параметров, поставщиков, связанного инструмента, описания и файлов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Button-IstoriyaIzmenenii-1"]'
    },
    content: {
      title: 'История изменений',
      description:
        'Открывает журнал изменений оборудования с датами и авторами действий.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Checkbox-VydelitVPoiske-1"]'
    },
    content: {
      title: 'Выделить в поиске',
      description:
        'Признак, который визуально выделяет оборудование в списках и поисковых результатах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Type-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Тип оборудования',
      description: 'Тип оборудования определяет доступный список подтипов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorEquipment-Type-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск типа',
      description: 'Поиск по наименованию типа оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Subtype-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Подтип оборудования',
      description: 'Подтип оборудования. Обязательное поле для сохранения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorEquipment-Subtype-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Поиск по наименованию подтипа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorEquipment-Button-Izmenit-2"]' },
    content: {
      title: 'Изменить тип и подтип',
      description:
        'Дает возможность изменить выбранный тип и подтип для оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorEquipment-Parameters"]' },
    content: {
      title: 'Параметры',
      description:
        'Здесь можно выбрать ответственного и типы операций, указать наличие ЧПУ, срок поставки и инвентарный номер.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Filter-Otvetstvennyi-1"]'
    },
    content: {
      title: 'Ответственный',
      description:
        'Сотрудник, ответственный за оборудование. Поле можно оставить без выбранного сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Filter-TipOperacii-2"]'
    },
    content: {
      title: 'Типы операций',
      description:
        'Типы производственных операций, для которых подходит оборудование.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Checkbox-IsCnc"]'
    },
    content: {
      title: 'С ЧПУ',
      description: 'Работы на этом оборудовании планируются в очереди станка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Field-SrokPostavki-3"]'
    },
    content: {
      title: 'Срок поставки',
      description: 'Срок поставки оборудования в днях.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Field-InventarnyiNomer-4"]'
    },
    content: {
      title: 'Инвентарный номер',
      description: 'Внутренний инвентарный номер оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachProvidersComponent-Column-Inn-1"]'
    },
    content: {
      title: 'ИНН поставщика',
      description: 'В столбце отображается ИНН каждого привязанного поставщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachProvidersComponent-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование поставщика',
      description:
        'В столбце отображается наименование каждого привязанного поставщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachProvidersComponent-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Удаление поставщика',
      description:
        'В этом столбце можно удалить поставщика из списка привязанных к оборудованию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="AttachProvidersComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить поставщика',
      description:
        'Открывает базу компаний для выбора поставщиков оборудования.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="AttachInstrumentComponent-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Привязанный инструмент или оснастка',
      description: 'В таблице показаны сущности, связанные с оборудованием.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="AttachInstrumentComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить инструмент или оснастку',
      description:
        'Открывает базу для выбора сущностей, связанных с оборудованием.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorEquipment-Field-VvediteOpisaniePrimechanie-2"]'
    },
    content: {
      title: 'Описание и примечание',
      description: 'Описание оборудования или служебное примечание к нему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorEquipment-Media"]' },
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
      description: 'Наименования файлов, прикреплённых к оборудованию.'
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
      description: 'Открепляет выбранные файлы от записи оборудования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AttachFileComponent-DragAndDrop"]' },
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
      description: 'Возвращает в базу оборудования без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет изменения оборудования после проверки обязательных полей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Arhiv-6"]'
    },
    content: {
      title: 'Архив',
      description:
        'Перемещает оборудование в архив после подтверждения действия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ButtonSaveAndCancel-Button-SozdatKopirovaniem-7"]'
    },
    content: {
      title: 'Создать копированием',
      description:
        'Создает новую карточку оборудования на основе текущих данных.'
    }
  }
];
