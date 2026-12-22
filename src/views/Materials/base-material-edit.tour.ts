import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование материала
 * @type Страница
 */
export const baseMaterialEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseMaterialEdit-Main"]' },
    content: {
      title: 'Редактирование материала',
      description: 'Основные элементы страницы «Редактирование материала».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorMaterial-Field-VyberiteNaimenovanieVNaimenovaniyaAliasy-1"]'
    },
    content: {
      title: 'Наименование/Алиас материала',
      description: 'Наименование материала'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Button-Prinadlezhnost-1"]'
    },
    content: {
      title: 'Принадлежность',
      description:
        'При клике открывается модальное окно, в котором показаны родительские позиции, к которым относится материал.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description:
        'При клике открывается модальное окно, в котором показана история изменения этого материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Attention"]' },
    content: {
      title: 'Выделить в поиске',
      description:
        'Признак, который визуально выделяет материал в списках и поисковых результатах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialAliasesTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование/Алиас материала',
      description: 'Наименование материала'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialAliasesTable-Column-PoUmolchaniyu-2"]'
    },
    content: {
      title: 'По умолчанию',
      description: 'Выбор наименования/алиаса по умолчанию для материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialAliasesTable-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Действия',
      description: 'Удаление наименования/алиаса материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MaterialAliasesTable-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Поле для ввода наименования/алиаса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialAliasesTable-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Button-Izmenit-3"]' },
    content: {
      title: 'Изменить',
      description:
        'Дает возможность изменить выбранный тип и подтип для материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Type-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Тип',
      description: 'Выбор типа профиля заготовки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorMaterial-Type-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по названию типа профиля.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Subtype-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Подтип',
      description: 'Выбор материала заготовки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorMaterial-Subtype-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по названию материала заготовки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CharacteristicsMaterial-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CharacteristicsMaterial-Column-Ei-2"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CharacteristicsMaterial-Column-Znachenie-3"]'
    },
    content: {
      title: 'Значение',
      description: 'Значение для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Parameters"]' },
    content: {
      title: 'Параметры',
      description:
        'Блок с единицей измерения по умолчанию и параметрами материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-DefaultUnit"]' },
    content: {
      title: 'Единица измерения по умолчанию',
      description: 'Единица измерения по умолчанию для материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование параметра.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Column-Ei-2"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения параметра.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Column-Znachenie-3"]'
    },
    content: {
      title: 'Значение',
      description: 'Значение для текущего параметра.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Column-Stolbec4-4"]' },
    content: {
      title: 'Действия',
      description: 'Удаление параметра.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Button-Dobavit-4"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Column-Inn-5"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Column-Naimenovanie-6"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Column-Stolbec7-7"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Button-DobavitIzBazy-5"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'При клике открывается окно для выбора поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorMaterial-Field-VvediteOpisaniePrimechanie-2"]'
    },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание материала или служебное примечание к нему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Media"]' },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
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
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Faily-2"]' },
    content: {
      title: 'Файлы',
      description: 'Файлы, прикреплённые к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Stolbec3-3"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printSelectedFiles
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printUnavailable
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Arhiv-4"]'
    },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ButtonSaveAndCancel-Button-DobavitNovoeIzdelieKZakazu-5"]'
    },
    content: {
      title: 'Добавить новое изделие к заказу',
      description: 'Выполняет действие «Добавить новое изделие к заказу».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Arhiv-6"]'
    },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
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
        'Создание новой позиции на основе выбранной с копированием параметров.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="NodeTable-Button-SohranitVVideOtchetaExel-1"]'
    },
    content: {
      title: 'Сохранить в виде отчета EXEL',
      description: 'Выполняет действие «Сохранить в виде отчета EXEL».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="Accessory-OpenGroup"] [data-tour-id="Accessory-Column-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="Accessory-OpenGroup"] [data-tour-id="Accessory-Column-designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение родительской сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="Accessory-OpenGroup"] [data-tour-id="Accessory-Column-name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование родительской сущности.'
    }
  }
];
