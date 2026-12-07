import type { TourStep } from '@/stores/onboarding';

/**
 * @title Норма времени операции
 * @type Modal
 */
export const modalNormTimeOperationTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalNormTimeOperation-Main"]' },
    content: {
      title: 'Норма времени операции',
      description: 'Основные элементы модального окна «Норма времени операции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNormTimeOperation-Column-Operaciya-1"]'
    },
    content: {
      title: 'Операция',
      description: 'Операция для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNormTimeOperation-Column-NormaVremeniCh-2"]'
    },
    content: {
      title: 'Норма времени, чч:мм',
      description: 'Норма времени, чч:мм для текущей записи.'
    }
  }
];
