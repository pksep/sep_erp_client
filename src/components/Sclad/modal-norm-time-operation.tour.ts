import type { TourStep } from '@/stores/onboarding';

/**
 * @title Норма времени по операциям
 * @type Modal
 */
export const modalNormTimeOperationTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalNormTimeOperation-Main"]' },
    content: {
      title: 'Норма времени по операциям',
      description:
        'В карточке показано, сколько времени по технологическому процессу требуется для выполнения каждой операции на одной штуке.'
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
      element: '[data-tour-id="ModalNormTimeOperation-OperationsTable"]'
    },
    content: {
      title: 'Операции технологического процесса',
      description:
        'Каждая строка содержит наименование операции и её норму времени.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNormTimeOperation-Column-Operaciya-1"]'
    },
    content: {
      title: 'Операция',
      description:
        'Наименование операции в технологическом процессе выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNormTimeOperation-Column-NormaVremeniCh-2"]'
    },
    content: {
      title: 'Норма времени, чч:мм',
      description:
        'Подготовительное, вспомогательное и основное время на одну штуку, сложенные и показанные в часах и минутах.'
    }
  }
];
