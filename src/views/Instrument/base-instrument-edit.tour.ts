import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование инструмента и оснастки
 * @type Страница
 */
export const baseInstrumentEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseInstrumentEdit-Main"]' },
    content: {
      title: 'Редактирование инструмента и оснастки',
      description:
        'Основные элементы страницы «Редактирование инструмента и оснастки».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Button-Prinadlezhnost-1"]'
    },
    content: {
      title: 'Принадлежность',
      description: 'Выполняет действие «Принадлежность».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Button-Izmenit-3"]'
    },
    content: {
      title: 'Изменить',
      description: 'Выполняет действие «Изменить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Filter-Otvetstvennyi-1"]'
    },
    content: {
      title: 'Ответственный:',
      description: 'Фильтрация данных по значению «Ответственный:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreatorInstrument-Column-Inn-1"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Конкретная позиция справочника с указанием марки или типоразмера инструмента.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreatorInstrument-Button-DobavitIzBazy-4"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreatorInstrument-Field-VvediteOpisaniePrimechanie-2"]'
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
      description:
        'Перемещение выбранной позиции в архив. Требуется выбор записи в таблице.'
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
      description:
        'Перемещение выбранной позиции в архив. Требуется выбор записи в таблице.'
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
        'Создание новой позиции на основе выбранной. Требуется выбор записи в таблице.'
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
