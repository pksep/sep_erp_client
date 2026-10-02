import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список поставщиков
 * @type Modal
 */
export const modalListProviderTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListProvider-Main"]' },
    content: {
      title: 'Список поставщиков',
      description: 'Основные элементы модального окна «Список поставщиков».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProvider-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListProvider-Column-Inn-2"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProvider-Column-Vybrannoe-3"]'
    },
    content: {
      title: 'Выбранное',
      description: 'Выбранное для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProvider-Column-Stolbec4-4"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProvider-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListProvider-Button-Dobavit-2"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectProviderTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="SelectProviderTable-Column-Inn-2"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="SelectProviderTable-Column-NaimenovaniePostavschika-3"]'
    },
    content: {
      title: 'Наименование поставщика',
      description: 'Наименование поставщика для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="SelectProviderTable-Filter-PoiskPoInnINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по ИНН и наименованию',
      description:
        'Фильтрация данных по значению «Поиск по ИНН и наименованию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectProviderTable-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
