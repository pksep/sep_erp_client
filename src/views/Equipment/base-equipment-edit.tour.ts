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
        'Откройте журнал изменений оборудования с датами и авторами выполненных действий.'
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
      description:
        'Выберите тип, к которому относится оборудование. После выбора список подтипов будет отфильтрован.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorEquipment-Type-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск типа',
      description: 'Найдите тип оборудования по его наименованию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Subtype-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Подтип оборудования',
      description:
        'Выберите подтип оборудования. Без выбранного подтипа сохранить запись нельзя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorEquipment-Subtype-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Найдите подходящий подтип по его наименованию.'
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
        'Выберите сотрудника, ответственного за оборудование, или оставьте значение «Не выбран».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Filter-TipOperacii-2"]'
    },
    content: {
      title: 'Типы операций',
      description:
        'Укажите типы производственных операций, для которых может использоваться оборудование.'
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
      description: 'Укажите срок поставки оборудования в днях.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorEquipment-Field-InventarnyiNomer-4"]'
    },
    content: {
      title: 'Инвентарный номер',
      description: 'Укажите внутренний инвентарный номер оборудования.'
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
        'Откройте базу поставщиков и выберите компании, которые поставляют оборудование.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="AttachInstrumentComponent-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Привязанный инструмент или оснастка',
      description:
        'В таблице отображаются инструменты и оснастка, связанные с оборудованием.'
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
        'Откройте базу и выберите инструмент или оснастку, которые нужно связать с оборудованием.'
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
      description: 'Порядковый номер файла в списке вложений.'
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
      description:
        'Отметьте все файлы или отдельные вложения для печати либо удаления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать файлов',
      description: 'Отправьте выбранные изображения или PDF-файлы на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'В архив',
      description: 'Исключите выбранные вложения из записи оборудования.'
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
      description:
        'Вернитесь к базе оборудования без сохранения внесённых изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Проверьте обязательные поля и сохраните изменения оборудования.'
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
