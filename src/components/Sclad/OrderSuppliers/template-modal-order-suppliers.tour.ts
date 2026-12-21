import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Шаблон заказа поставщику
 * @type Modal
 */
export const templateModalOrderSuppliersTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="TemplateModalOrderSuppliers-Main"]' },
    content: {
      title: 'Шаблон заказа поставщику',
      description:
        'В карточке проверяют позиции заказа склада и передают их в производство.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TemplateModalOrderSuppliers-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TemplateModalOrderSuppliers-Button-VProizvodstvo-2"]'
    },
    content: {
      title: 'В производство',
      description: 'Выполняет действие «В производство».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TemplateModalOrderSuppliers-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printUnavailable
    }
  }
];
