import type { TourStep } from '@/stores/onboarding';

/**
 * @title Привязка сущности к компании
 * @type Modal
 */
export const modalAttachmentCompanyEntityTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAttachmentCompanyEntity-Main"]' },
    content: {
      title: 'Выбор поставок',
      description:
        'Выберите категорию и укажите позиции, по которым нужно отобрать компании в базе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAttachmentCompanyEntity-Category-material"]'
    },
    content: {
      title: 'Материалы',
      description: 'Открывает выбор материалов для фильтра компаний.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachmentCompanyEntity-Category-equipment"]'
    },
    content: {
      title: 'Оборудование',
      description: 'Открывает выбор оборудования для фильтра компаний.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachmentCompanyEntity-Category-instrument"]'
    },
    content: {
      title: 'Инструменты и оснастка',
      description:
        'Открывает выбор инструментов и оснастки для фильтра компаний.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAttachmentCompanyEntity-Category-inventary"]'
    },
    content: {
      title: 'Техника и инвентарь',
      description: 'Открывает выбор техники и инвентаря для фильтра компаний.'
    }
  }
];
