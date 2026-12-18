import type { TourStep } from '@/stores/onboarding';

/**
 * @title Рабочие операции
 * @type Modal
 */
export const modalWorkingsOperationsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalWorkingsOperations-Main"]' },
    content: {
      title: 'Рабочие операции',
      description:
        'В карточке собраны операции сборки или металлообработки с незавершёнными работами.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalWorkingsOperations-OperationCards"]'
    },
    content: {
      title: 'Карточки операций',
      description:
        'На карточке указаны название операции и количество незавершённых работ. По нажатию открывается список работ по операции.'
    }
  }
];
