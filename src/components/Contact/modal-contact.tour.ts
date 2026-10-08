import type { TourStep } from '@/stores/onboarding';

/**
 * @title Контакт
 * @type Modal
 */
export const modalContactTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalContact-Main"]' },
    content: {
      title: 'Контакт',
      description: 'Основные элементы модального окна «Контакт».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalContact-Field-VvediteFio-1"]' },
    content: {
      title: 'Введите ФИО',
      description: 'Поле «Введите ФИО».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalContact-Field-VvediteDolzhnost-2"]'
    },
    content: {
      title: 'Введите должность',
      description: 'Поле «Введите должность».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalContact-Field-Pole3-3"]' },
    content: {
      title: 'Поле 3',
      description: 'Поле «Поле 3».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalContact-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalContact-Button-Redaktirovat-2"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalContact-Button-Dobavit-3"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalContact-Button-Otmenit-4"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalContact-Button-Sozdat-5"]' },
    content: {
      title: 'Создать',
      description: 'Добавление новой позиции в справочник.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RequisiteTable-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachCompanyComponent-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachCompanyComponent-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachCompanyComponent-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachCompanyComponent-Button-Deistvie1-1"]'
    },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachCompanyComponent-Button-DobavitIzBazy-2"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  }
];
