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
        'В карточке операции производственного задания выбирают позиции, назначают исполнителей и оборудование и указывают количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Izobrazhenie-2"]'
    },
    content: {
      title: 'Изображение',
      description: 'Изображение позиции производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Oboznachenie-3"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение позиции производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Naimenovanie-4"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование позиции производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-VybrannoeKolVo-5"]'
    },
    content: {
      title: 'Выбранное количество',
      description: 'Количество для выбранной позиции производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Ispolniteli-6"]'
    },
    content: {
      title: 'Исполнители',
      description:
        'Исполнители для выбранной позиции производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Выбор исполнителя',
      description:
        'Для операции выбирается один исполнитель. В списке доступен поиск. Зелёный кружок отмечает сотрудников, прикреплённых к типу операции. Дополнительные исполнители назначаются после создания ПЗ в окне «Разделение операции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Column-Oborudovanie-7"]'
    },
    content: {
      title: 'Оборудование',
      description:
        'Оборудование для выбранной позиции производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="POTableByTypeOperation-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Выбор оборудования',
      description:
        'Для операции выбирается одна единица оборудования. Зелёный кружок отмечает оборудование, прикреплённое к типу операции. Оборудование, выбранное для другой операции этой детали, недоступно. Разделить операцию между несколькими единицами можно после создания ПЗ в окне «Разделение операции».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperation-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие модального окна без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOperation-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Закрытие модального окна с сохранением изменений.'
    }
  }
];
