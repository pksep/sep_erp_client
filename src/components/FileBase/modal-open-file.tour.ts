import type { TourStep } from '@/stores/onboarding';

/**
 * @title Открытие файла
 * @type Modal
 */
export const modalOpenFileTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Main"]' },
    content: {
      title: 'Открытие файла',
      description: 'Основные элементы модального окна «Открытие файла».'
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
  }
];
