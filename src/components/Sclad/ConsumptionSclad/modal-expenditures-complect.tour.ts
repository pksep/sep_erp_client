import type { TourStep } from '@/stores/onboarding';

/**
 * @title Расход комплекта
 * @type Modal
 */
export const modalExpendituresComplectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalExpendituresComplect-Main"]' },
    content: {
      title: 'Расход комплекта',
      description: 'Основные элементы модального окна «Расход комплекта».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ExpendituresComplectationTable-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ExpendituresComplectationTable-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ExpendituresComplectationTable-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название текущей сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ExpendituresComplectationTable-Column-KolVo-4"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Заказанное кол-во по ЗП и по ЗС'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ExpendituresComplectationTable-Column-Stoimost-5"]'
    },
    content: {
      title: 'Стоимость',
      description: 'не реализовано'
    }
  }
];
