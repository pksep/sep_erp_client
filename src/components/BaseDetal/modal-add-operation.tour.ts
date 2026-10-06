import type { TourStep } from '@/stores/onboarding';

/**
 * @title Добавление операции
 * @type Modal
 */
export const modalAddOperationTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddOperation-Main"]' },
    content: {
      title: 'Добавление операции',
      description: 'Основные элементы модального окна «Добавление операции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Filter-TipOperacii-1"]'
    },
    content: {
      title: 'Тип операции:',
      description: 'Фильтрация данных по значению «Тип операции:».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddOperation-Column-VybrannoeOborudovanie-1"]'
    },
    content: {
      title: 'Выбранное оборудование',
      description: 'Выбранное оборудование для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Button-Dobavit-1"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddOperation-Column-VybrannyeInstrumenty-2"]'
    },
    content: {
      title: 'Выбранные инструменты',
      description: 'Выбранные инструменты для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Button-Dobavit-2"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Column-VybrannayaOsnastka-3"]'
    },
    content: {
      title: 'Выбранная оснастка',
      description: 'Выбранная оснастка для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Button-Dobavit-3"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddOperation-Column-VybrannyiMeritelnyiInstrument-4"]'
    },
    content: {
      title: 'Выбранный мерительный инструмент',
      description: 'Выбранный мерительный инструмент для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Button-Dobavit-4"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Button-Otmenit-5"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddOperation-Button-Sohranit-6"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddOperation-Button-Pechat-7"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  }
];
