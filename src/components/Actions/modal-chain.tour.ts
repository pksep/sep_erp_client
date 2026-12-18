import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalChain-Main"]';

/**
 * @title Цепочка событий
 * @type Modal
 */
export const modalChainTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Цепочка событий',
      description:
        'В карточке на схеме показаны исходное событие и цепочки связанных с ним действий.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalChain-Author"]`
    },
    content: {
      title: 'Автор события',
      description: 'Логин сотрудника, выполнившего исходное действие.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalChain-CreatedAt"]`
    },
    content: {
      title: 'Дата создания',
      description: 'Дата исходного события.'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="ModalChain-Flow"]` },
    content: {
      title: 'Схема событий',
      description:
        'Каждый блок содержит описание действия и время. По нажатию на блок выделяется его ветка. Повторное нажатие или выбор исходного события возвращает первоначальное выделение.'
    }
  }
];
