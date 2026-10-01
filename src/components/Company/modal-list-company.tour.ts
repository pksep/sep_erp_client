import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список компаний
 * @type Modal
 */
export const modalListCompanyTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListCompany-Main"]' },
    content: {
      title: 'Список компаний',
      description: 'Основные элементы модального окна «Список компаний».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListCompany-Column-Naimenovanie-1"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название компании.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListCompany-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListCompany-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalListCompany-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectCompanyTable-Filter-PoTipu-1"]'
    },
    content: {
      title: 'По типу:',
      description: 'Фильтрация данных по значению «По типу:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectCompanyTable-Filter-PoOsobennostyam-2"]'
    },
    content: {
      title: 'По особенностям:',
      description: 'Фильтрация данных по значению «По особенностям:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectCompanyTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectCompanyTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название компании.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectCompanyTable-Column-TipKompanii-3"]'
    },
    content: {
      title: 'Тип компании',
      description: 'Тип компании для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="SelectCompanyTable-Filter-PoiskPoNaimenovaniyu-3"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Фильтрация данных по значению «Поиск по наименованию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="SelectCompanyTable-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
