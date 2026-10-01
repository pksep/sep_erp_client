import type { TourStep } from '@/stores/onboarding';

/**
 * @title Работники по изделию
 * @type Modal
 */
export const modalWorkersForIzdTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Main"]' },
    content: {
      title: 'Работники по изделию',
      description: 'Основные элементы модального окна «Работники по изделию».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Button-Arhiv-1"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkersForIzdTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkersForIzdTable-Column-Element-2"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkersForIzdTable-Column-Zakaza-3"]'
    },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkersForIzdTable-Column-DataZakaza-4"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="WorkersForIzdTable-Column-DataPlanovoiGotovnostiSklada-5"]'
    },
    content: {
      title: 'Дата плановой готовности склада',
      description:
        'Необходимая дата производства сущности для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkersForIzdTable-Column-Zakazano-6"]'
    },
    content: {
      title: 'Заказано',
      description: 'Заказанное кол-во на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="WorkersForIzdTable-Column-KolVoVZadanii-7"]'
    },
    content: {
      title: 'Кол-во в задании',
      description: 'Кол-во в задании для текущей записи.'
    }
  }
];
