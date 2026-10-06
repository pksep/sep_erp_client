import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление файла
 * @type Modal
 */
export const modalAddFileTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddFile-Main"]' },
    content: {
      title: 'Добавление файла',
      description: 'Основные элементы модального окна «Добавление файла».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddFile-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddFile-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddFile-Field-VvediteNaimenovanie-2"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddFile-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddFile-Button-ZagruzitVseFaily-3"]'
    },
    content: {
      title: 'Загрузить все файлы',
      description: 'Выполняет действие «Загрузить все файлы».'
    }
  }
];
