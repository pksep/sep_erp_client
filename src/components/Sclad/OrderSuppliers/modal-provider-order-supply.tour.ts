import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заказ поставщику
 * @type Modal
 */
export const modalProviderOrderSupplyTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalProviderOrderSupply-Main"]' },
    content: {
      title: 'Заказ поставщику',
      description:
        'В карточке заказа поставщику показаны реквизиты, заказанные материалы, примечание и вложения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProviderOrderSupply-Details"]' },
    content: {
      title: 'Реквизиты заказа',
      description: 'Поставщик, номер счета, даты и сохранённая сумма заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProviderOrderSupply-Positions"]'
    },
    content: {
      title: 'Заказанные материалы',
      description:
        'Полный состав заказа с количеством, примечаниями и суммами позиций, включая уже полученные.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProviderOrderSupply-Description"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Общее примечание, сохранённое при создании заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProviderOrderSupply-Documents"]'
    },
    content: {
      title: 'Медиа файлы',
      description: 'Просмотр вложений заказа через слайдер и таблицу файлов.'
    }
  }
];
