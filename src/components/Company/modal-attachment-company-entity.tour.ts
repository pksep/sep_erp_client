import type { TourStep } from '@/stores/onboarding';

/**
 * @title Привязка сущности к компании
 * @type Modal
 */
export const modalAttachmentCompanyEntityTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAttachmentCompanyEntity-Main"]' },
    content: {
      title: 'Привязка сущности к компании',
      description:
        'Основные элементы модального окна «Привязка сущности к компании».'
    }
  }
];
