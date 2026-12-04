import type { TourStep } from '@/stores/onboarding';

/**
 * @title Технологический процесс
 * @type Modal
 */
export const modalTechProcessTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Main"]' },
    content: {
      title: 'Технологический процесс',
      description:
        'Основные элементы модального окна «Технологический процесс».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-NaimenovanieOperacii-3"]'
    },
    content: {
      title: 'Наименование операции',
      description: 'Наименование операции для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-PodgotovitelnoeVremyaNM-4"]'
    },
    content: {
      title: 'Подготовительное время, н.м.',
      description: 'Подготовительное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-VspomogatelnoeVremyaNM-5"]'
    },
    content: {
      title: 'Вспомогательное время, н.м.',
      description: 'Вспомогательное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-OsnovnoeVremyaNM-6"]'
    },
    content: {
      title: 'Основное время, н.м.',
      description: 'Основное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-TrebuemoeOborudovanie-7"]'
    },
    content: {
      title: 'Требуемое оборудование',
      description:
        'Оборудование, необходимое для выполнения операции. При нажатии на название открывается карточка оборудования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-TrebuemyiInstrument-8"]'
    },
    content: {
      title: 'Требуемый инструмент',
      description:
        'Инструменты, необходимые для выполнения операции. При нажатии на название открывается карточка инструмента.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-Osnastka-9"]'
    },
    content: {
      title: 'Оснастка',
      description:
        'Приспособления, используемые при выполнении операции. При нажатии на название открывается карточка оснастки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-MeritelnyiInstrument-10"]'
    },
    content: {
      title: 'Мерительный инструмент',
      description:
        'Инструменты для измерений и контроля при выполнении операции. При нажатии на название открывается карточка мерительного инструмента.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-DobavitOperaciyu-1"]'
    },
    content: {
      title: 'Добавить операцию',
      description: 'Выполняет действие «Добавить операцию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-Redaktirovat-2"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-IstoriyaIzmenenii-4"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Otmenit-5"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-Sohranit-6"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Pechat-7"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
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
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otkryt-1"]' },
    content: {
      title: 'Открыть',
      description: 'Выполняет действие «Открыть».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Skachat-2"]' },
    content: {
      title: 'Скачать',
      description: 'Выполняет действие «Скачать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Pechat-3"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-IstoriyaIzmenenii-4"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Prinadlezhnost-5"]'
    },
    content: {
      title: 'Принадлежность',
      description: 'Выполняет действие «Принадлежность».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOpenFile-Button-ProsmotretDrugieVersiiDokumenta-6"]'
    },
    content: {
      title: 'Просмотреть другие версии документа',
      description: 'Выполняет действие «Просмотреть другие версии документа».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Redaktirovat-7"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Filter-Otvetstvennyi-1"]'
    },
    content: {
      title: 'Ответственный:',
      description: 'Фильтрация данных по значению «Ответственный:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Field-VvediteNaimenovanie-2"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otmena-8"]' },
    content: {
      title: 'Отмена',
      description: 'Выполняет действие «Отмена».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Sohranit-9"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalInstrumentInformation-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalInstrumentInformation-Field-Otsutstvuet-1"]'
    },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalInstrumentInformation-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="GeneralTableProvider-Column-Inn-1"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="GeneralTableProvider-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  }
];
