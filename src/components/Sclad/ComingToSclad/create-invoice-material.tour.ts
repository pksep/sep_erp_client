import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание материала из документа
 * @type Modal
 */
export const createInvoiceMaterialTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CreateInvoiceMaterial-Main"]' },
    content: {
      title: 'Создание материала из документа',
      description:
        'В карточке можно заполнить данные нового материала и добавить его в приход.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateInvoiceMaterial-Main"] [data-tour-id="CreatorMaterial-Field-VyberiteNaimenovanieVNaimenovaniyaAliasy-1"]'
    },
    content: {
      title: 'Наименование материала',
      description:
        'Заполняется наименованием из документа. Значение можно отредактировать.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateInvoiceMaterial-Main"] [data-tour-id="CreatorMaterial-InlineSave"]'
    },
    content: {
      title: 'Создать',
      description:
        'Сохраняет материал в каталоге и добавляет его в выбранные позиции прихода с количеством и суммой из документа.'
    }
  }
];
