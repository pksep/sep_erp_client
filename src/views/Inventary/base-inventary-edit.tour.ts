import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование техники и инвентаря
 * @type Страница
 */
export const baseInventaryEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseInventaryEdit-Main"]' },
    content: {
      title: 'Редактирование техники и инвентаря',
      description:
        'Страница для редактирования основных данных техники и инвентаря, типа и подтипа, параметров, поставщиков, описания и файлов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование техники и инвентаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Button-IstoriyaIzmenenii-1"]'
    },
    content: {
      title: 'История изменений',
      description:
        'Откройте журнал изменений техники или инвентаря с датами и авторами выполненных действий.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Checkbox-VydelitVPoiske-1"]'
    },
    content: {
      title: 'Выделить в поиске',
      description:
        'Признак, который визуально выделяет технику и инвентарь в списках и поисковых результатах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Type-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Тип техники или инвентаря',
      description:
        'Выберите тип, к которому относится техника или инвентарь. После выбора список подтипов будет отфильтрован.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInventary-Type-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск типа',
      description: 'Найдите тип техники или инвентаря по его наименованию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Subtype-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Подтип техники или инвентаря',
      description:
        'Выберите подтип техники или инвентаря. Без выбранного подтипа сохранить запись нельзя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInventary-Subtype-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск подтипа',
      description: 'Найдите подходящий подтип по его наименованию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Button-Izmenit-2"]'
    },
    content: {
      title: 'Изменить тип и подтип',
      description:
        'Дает возможность изменить выбранный тип и подтип для техники или инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorInventary-Parameters"]' },
    content: {
      title: 'Параметры',
      description:
        'Блок для выбора ответственного, срока поставки, среднего потребления и минимального остатка на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Filter-Otvetstvennyi-1"]'
    },
    content: {
      title: 'Ответственный',
      description:
        'Выберите сотрудника, ответственного за технику или инвентарь, или оставьте значение «Не выбран».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Field-SrokPostavki-2"]'
    },
    content: {
      title: 'Срок поставки',
      description: 'Укажите срок поставки техники или инвентаря в днях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInventary-Field-SrednemesyachnoePotreblenie-3"]'
    },
    content: {
      title: 'Среднемесячное потребление',
      description: 'Укажите среднемесячное потребление техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInventary-Field-MinimalnyiOstatok-4"]'
    },
    content: {
      title: 'Минимальный остаток на складе',
      description:
        'Укажите минимальный остаток техники или инвентаря на складе.'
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
        'В этом столбце можно удалить поставщика из списка привязанных к технике или инвентарю.'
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
        'Откройте базу поставщиков и выберите компании, которые поставляют технику или инвентарь.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInventary-Field-VvediteOpisaniePrimechanie-2"]'
    },
    content: {
      title: 'Описание и примечание',
      description: 'Описание техники или инвентаря либо служебное примечание.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorInventary-Media"]' },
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
      description: 'Наименования файлов, прикреплённых к технике или инвентарю.'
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
      description: tourActionDescriptions.printSelectedFiles
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'В архив',
      description:
        'Исключите выбранные вложения из записи техники или инвентаря.'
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
      description:
        'Вернитесь к базе техники и инвентаря без сохранения внесённых изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Проверьте обязательные поля и сохраните изменения техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Arhiv-6"]'
    },
    content: {
      title: 'Архив',
      description:
        'Перемещает технику или инвентарь в архив после подтверждения действия.'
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
        'Создает новую карточку техники или инвентаря на основе текущих данных.'
    }
  }
];
