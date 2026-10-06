import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список изделий
 * @type Modal
 */
export const modalListProductTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListProduct-Main"]' },
    content: {
      title: 'Список изделий',
      description: 'Основные элементы модального окна «Список изделий».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListProduct-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProduct-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProduct-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListProduct-Column-Artikul-3"]' },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProduct-Column-Naimenovanie-4"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование изделие. При клике открывает модальное окно с дополнительной инфромацией.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalListProduct-Filter-PoiskPoOboznacheniyuArtikuluINaimenovaniyu-2"]'
    },
    content: {
      title: 'Поиск по обозначению, артикулу и наименованию',
      description:
        'Фильтрация данных по значению «Поиск по обозначению, артикулу и наименованию».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListProduct-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListProduct-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
