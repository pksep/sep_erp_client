import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список накладных для склада
 * @type Modal
 */
export const modalListWaybillForStockTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListWaybillForStock-Main"]' },
    content: {
      title: 'Список накладных для склада',
      description:
        'В карточке показаны дата, время и количество по каждой отгрузке на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListWaybillForStock-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListWaybillForStock-Column-DataIVremya-2"]'
    },
    content: {
      title: 'Дата и время',
      description: 'Дата и время выполнения действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListWaybillForStock-Column-KolVo-3"]'
    },
    content: {
      title: 'Кол-во',
      description: 'отгруженное кол-во'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListWaybillForStock-Column-Fio-4"]'
    },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество контакта.'
    }
  }
];
