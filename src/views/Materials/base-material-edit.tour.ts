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
      title: 'Выберите наименование в “Наименования / Алиасы”',
      description: 'Поле «Выберите наименование в “Наименования / Алиасы”».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Button-Prinadlezhnost-1"]'
    },
    content: {
      title: 'Принадлежность',
      description: 'Выполняет действие «Принадлежность».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Button-Izmenit-3"]' },
    content: {
      title: 'Изменить',
      description: 'Выполняет действие «Изменить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Column-Ei-2"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorMaterial-Column-Znachenie-3"]'
    },
    content: {
      title: 'Значение',
      description: 'Значение для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorMaterial-Column-Stolbec4-4"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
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
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorMaterial-Field-VvediteOpisaniePrimechanie-2"]'
    },
    content: {
      title: 'Введите описание / примечание',
      description: 'Поле «Введите описание / примечание».'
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
      description: 'Вывод списка задач на печать.'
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
      element: '[data-tour-id="SelectMaterialTypeTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="SelectMaterialTypeTable-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Фильтрация данных по значению «Поиск по наименованию».'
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
    attachTo: {
      element: '[data-tour-id="MaterialAliasesTable-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialAliasesTable-Column-PoUmolchaniyu-2"]'
    },
    content: {
      title: 'По умолчанию',
      description: 'По умолчанию для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialAliasesTable-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MaterialAliasesTable-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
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
    attachTo: {
      element: '[data-tour-id="NodeTable-Button-SohranitVVideOtchetaExel-1"]'
    },
    content: {
      title: 'Сохранить в виде отчета EXEL',
      description: 'Выполняет действие «Сохранить в виде отчета EXEL».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Accessory-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Accessory-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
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
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  }
];
