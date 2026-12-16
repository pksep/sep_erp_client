import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Уведомление
 * @type Modal
 */
export const notificationModalTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="NotificationModal-Main"]' },
    content: {
      title: 'Уведомление',
      description: 'Основные элементы модального окна «Уведомление».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="NotificationModal-Button-ReadAll"]' },
    content: {
      title: 'Прочитать все',
      description:
        'Отмечает все ваши непрочитанные уведомления прочитанными, включая ещё не загруженные в список.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="NotificationModal-Button-Zakryt-1"]' },
    content: {
      title: 'Закрыть',
      description: 'Закрытие окна.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-2"]'
    },
    content: {
      title: 'Технологический процесс',
      description: 'Выполняет действие «Технологический процесс».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-3"]'
    },
    content: {
      title: 'Технологический процесс ( )',
      description: 'Выполняет действие «Технологический процесс ( )».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalDetal-Button-Deistvie4-4"]' },
    content: {
      title: 'Действие 4',
      description: 'Выполняет действие «Действие 4».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalDetal-Field-Otsutstvuet-1"]' },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalDetal-Button-Sebestoimost-5"]' },
    content: {
      title: 'Себестоимость',
      description: 'Выполняет действие «Себестоимость».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-IstoriyaIzmenenii-6"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableZag-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableZag-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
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
      description: tourActionDescriptions.printFile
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
    attachTo: { element: '[data-tour-id="Accessory-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Accessory-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  }
];
