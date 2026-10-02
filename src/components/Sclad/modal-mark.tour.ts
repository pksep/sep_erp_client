import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отметка выполнения
 * @type Modal
 */
export const modalMarkTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalMark-Main"]' },
    content: {
      title: 'Отметка выполнения',
      description: 'Основные элементы модального окна «Отметка выполнения».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Filter-Ispolniteli-1"]' },
    content: {
      title: 'Исполнители:',
      description: 'Фильтрация данных по значению «Исполнители:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Column-Podgotovitelnoe-2"]'
    },
    content: {
      title: 'Подготовительное',
      description: 'Подготовительное для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Vspomogatelnoe-3"]' },
    content: {
      title: 'Вспомогательное',
      description: 'Вспомогательное для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Osnovnoe-4"]' },
    content: {
      title: 'Основное',
      description: 'Основное для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-ObscheeVremya-5"]' },
    content: {
      title: 'Общее время',
      description: 'Суммарное время выполнения задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Na1Sht-6"]' },
    content: {
      title: 'На 1 шт',
      description: 'На 1 шт для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-NaPartiyu-7"]' },
    content: {
      title: 'На партию',
      description: 'На партию для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Stolbec8-8"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Column-Podgotovitelnoe-9"]'
    },
    content: {
      title: 'Подготовительное',
      description: 'Подготовительное для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Column-Vspomogatelnoe-10"]'
    },
    content: {
      title: 'Вспомогательное',
      description: 'Вспомогательное для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Osnovnoe-11"]' },
    content: {
      title: 'Основное',
      description: 'Основное для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-ObscheeVremya-12"]' },
    content: {
      title: 'Общее время',
      description: 'Суммарное время выполнения задания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Na1Sht-13"]' },
    content: {
      title: 'На 1 шт',
      description: 'На 1 шт для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-NaPartiyu-14"]' },
    content: {
      title: 'На партию',
      description: 'На партию для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Field-VvediteOpisaniePrimechanie-1"]'
    },
    content: {
      title: 'Введите описание / примечание',
      description: 'Поле «Введите описание / примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Button-IstoriyaIzmenenii-1"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Button-Sohranit-3"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Button-Obnovit-4"]' },
    content: {
      title: 'Обновить',
      description: 'Выполняет действие «Обновить».'
    }
  }
];
