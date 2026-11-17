import type { TourStep } from '@/stores/onboarding';

/**
 * @title Задача
 * @type Modal
 */
export const modalTaskTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalTask-Controllers"]' },
    content: {
      title: 'Контроллер',
      description:
        'Выберите одного или нескольких пользователей. Контроллеры управляют атрибутами задачи и составом контроллеров. Автор назначается автоматически, последнего контроллера удалить нельзя. После удаления из списка автор сохраняется в истории, но теряет права управления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Main"]' },
    content: {
      title: 'Задача',
      description: 'Основные элементы модального окна «Задача».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Button-Deistvie2-2"]' },
    content: {
      title: 'Действие 2',
      description: 'Выполняет действие «Действие 2».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Button-Deistvie3-3"]' },
    content: {
      title: 'Действие 3',
      description: 'Выполняет действие «Действие 3».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTask-Field-NaimenovanieZadachi-1"]'
    },
    content: {
      title: 'Наименование задачи',
      description: 'Поле «Наименование задачи».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-CreatorFields"]' },
    content: {
      title: 'Поля контроллеров задачи',
      description:
        'Контроллеры управляют задачей и назначают контроллеров, ответственных и исполнителей. Ответственные могут менять только состав исполнителей. Настройка проекта «Атрибуты можно менять только владельцу» открывает участникам значения остальных атрибутов. Дату начала работ могут менять также исполнители. Описание доступно всем участникам. В архив задачу отправляют контроллеры и ответственные с учётом ограничений исходной колонки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Responsibles"]' },
    content: {
      title: 'Ответственный',
      description:
        'Контроллер выбирает одного или нескольких ответственных из пользователей проекта. Ответственный назначает исполнителей и может отправить задачу в архив, если это разрешает исходная колонка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-TimeNorm"]' },
    content: {
      title: 'Норма времени',
      description:
        'Необязательная плановая длительность задачи. Нажмите на число, задайте часы и минуты и сохраните выбор. Например, 1 час 30 минут сохраняется как 90 минут. Часы могут быть больше 24. Нулевая длительность очищает норму; отмена и закрытие панели сохраняют прежнее значение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Description"]' },
    content: {
      title: 'Описание задачи',
      description:
        'Описание задачи или подзадачи могут редактировать все пользователи с доступом к ней, независимо от создателя и назначения. Снятие назначения не ограничивает редактирование описания. Фотографии появляются в компактном размере. Наведите на фотографию и потяните за угол, чтобы изменить размер с сохранением пропорций. Нажатие на фотографию открывает просмотр. Если фотографию из документа нельзя вставить напрямую, сохраните её как файл и добавьте через «Прикрепить файл» или перетащите в описание. Архив доступен только для чтения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Entity"]' },
    content: {
      title: 'Сущность',
      description:
        'Название выбранного изделия, сборки или детали открывает стандартное окно краткой информации. Крестик открывает выбор для замены, доступный контроллерам задачи. Отмена выбора сохраняет прежнюю связь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-ExecutionDate"]' },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Срок расположен в блоке контроллеров задачи. Календарь позволяет выбрать дату, часы и минуты тем же редактором времени, что используется в ручном начале ПЗ. Только контроллеры могут менять требуемое время готовности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-StartDate"]' },
    content: {
      title: 'Для исполнителя',
      description:
        'Дата начала работ расположена ниже разделителя. Выберите дату, часы и минуты и сохраните выбор; используется тот же редактор времени, что в ручном начале ПЗ. Её могут изменять текущие исполнители и контроллеры задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Filter-NeVybran-2"]' },
    content: {
      title: 'Не выбран',
      description: 'Фильтрация данных по значению «Не выбран».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Filter-Filtr3-3"]' },
    content: {
      title: 'Фильтр 3',
      description: 'Фильтрация данных по значению «Фильтр 3».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTask-Button-DobavitPodzadachu-4"]'
    },
    content: {
      title: 'Добавить подзадачу',
      description: 'Выполняет действие «Добавить подзадачу».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Filter-Filtr4-4"]' },
    content: {
      title: 'Фильтр 4',
      description: 'Фильтрация данных по значению «Фильтр 4».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Button-Otmenit-5"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Button-Sohranit-6"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TiptapEditor-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TiptapEditor-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskHistory-Button-Povtorit-1"]' },
    content: {
      title: 'Повторить',
      description: 'Выполняет действие «Повторить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskHistory-Button-Zagruzka-2"]' },
    content: {
      title: 'Загрузка…',
      description: 'Выполняет действие «Загрузка…».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskPrioritySelect-Button-Deistvie1-1"]'
    },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskTagsSelect-Button-NeVybran-1"]' },
    content: {
      title: '+ Не выбран',
      description: 'Выполняет действие «+ Не выбран».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardUserFilter-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BoardUserFilter-Button-Element-1"]' },
    content: {
      title: '+',
      description: 'Выполняет действие «+».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="BoardUserFilter-Filter-PoiskPoFioLoginuIliTabelnomuNomeru-2"]'
    },
    content: {
      title: 'Поиск по ФИО, логину или табельному номеру',
      description:
        'Фильтрация данных по значению «Поиск по ФИО, логину или табельному номеру».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BoardUserFilter-Button-Deistvie2-2"]'
    },
    content: {
      title: 'Действие 2',
      description: 'Выполняет действие «Действие 2».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskLocationPicker-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskLocationPicker-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TaskLocationPicker-Filter-Filtr3-3"]'
    },
    content: {
      title: 'Фильтр 3',
      description: 'Фильтрация данных по значению «Фильтр 3».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskCard-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  }
];
