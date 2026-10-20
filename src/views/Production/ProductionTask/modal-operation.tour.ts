import type { TourStep } from '@/stores/onboarding';

/**
 * @title Операция производственного задания
 * @type Modal
 */
export const modalOperationTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalOperation-Main"]' },
    content: {
      title: 'Операция производственного задания',
      description:
        'Основные элементы модального окна «Операция производственного задания».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperation-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperation-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Izobrazhenie-2"]'
    },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Oboznachenie-3"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Naimenovanie-4"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-VybrannoeKolVo-5"]'
    },
    content: {
      title: 'Выбранное кол-во',
      description: 'Выбранное кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Ispolniteli-6"]'
    },
    content: {
      title: 'Исполнители',
      description:
        'При создании и разделении ПЗ можно выбрать любого сотрудника. Зелёный кружок отмечает прикреплённых к типу операции. При создании ПЗ выберите одного исполнителя на операцию; дополнительные назначения добавляются после создания ПЗ в модалке «Разделение операции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Oborudovanie-7"]'
    },
    content: {
      title: 'Оборудование',
      description:
        'Можно выбрать любое оборудование. Зелёный кружок отмечает прикреплённое к типу операции. При создании ПЗ выберите одну единицу оборудования на операцию. Распределение между несколькими единицами оборудования доступно после создания ПЗ в модалке «Разделение операции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  }
];
