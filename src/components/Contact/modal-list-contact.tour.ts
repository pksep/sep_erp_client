import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список контактов
 * @type Modal
 */
export const modalListContactTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListContact-Main"]' },
    content: {
      title: 'Список контактов',
      description: 'Основные элементы модального окна «Список контактов».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListContact-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListContact-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListContact-Button-Deistvie1-1"]'
    },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListContact-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListContact-Button-Dobavit-3"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectContactTable-Filter-PoTipu-1"]'
    },
    content: {
      title: 'По типу:',
      description: 'Фильтрация данных по значению «По типу:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectContactTable-Filter-PoOsobennostyam-2"]'
    },
    content: {
      title: 'По особенностям:',
      description: 'Фильтрация данных по значению «По особенностям:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectContactTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectContactTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectContactTable-Column-TipKompanii-3"]'
    },
    content: {
      title: 'Тип компании',
      description: 'Тип компании для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="SelectContactTable-Filter-PoiskPoNaimenovaniyu-3"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Фильтрация данных по значению «Поиск по наименованию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectContactTable-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
