import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список пользователей
 * @type Modal
 */
export const modalListUserTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListUser-Main"]' },
    content: {
      title: 'Список пользователей',
      description: 'Основные элементы модального окна «Список пользователей».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListUser-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListUser-Column-TabelnyiNomer-2"]'
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListUser-Column-Fio-3"]' },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество контакта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListUser-Column-Stolbec4-4"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListUser-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListUser-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTableList-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UserTableList-Column-TabelnyiNomer-2"]'
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTableList-Column-Dolzhnost-3"]' },
    content: {
      title: 'Должность',
      description: 'Должность для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTableList-Column-Fio-4"]' },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество контакта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableList-Filter-PoiskPoInicialamITabelyu-1"]'
    },
    content: {
      title: 'Поиск по инициалам и табелю',
      description:
        'Фильтрация данных по значению «Поиск по инициалам и табелю».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserTableList-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
