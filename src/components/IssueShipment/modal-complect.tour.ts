import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплект отгрузки
 * @type Modal
 */
export const modalComplectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Main"]' },
    content: {
      title: 'Комплект отгрузки',
      description: 'Основные элементы модального окна «Комплект отгрузки».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Oboznachenie-3"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Naimenovanie-4"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название текущей сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-KolVo-5"]' },
    content: {
      title: 'Кол-во',
      description: 'Заказанное кол-во по ЗП и по ЗС'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  }
];
