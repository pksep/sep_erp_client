import type { TourStep } from '@/stores/onboarding';

/**
 * @title Список накладных поставщиков
 * @type Modal
 */
export const modalListWayBillProvidersTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalListWaybillProviders"]' },
    content: {
      title: 'Список накладных поставщиков',
      description:
        'Основные элементы модального окна «Список накладных поставщиков».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListWaybillProviders-Button-Cancel"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalListWaybillProviders-Button-Add"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BuyersTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BuyersTable-Column-Naimenovanie-2"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BuyersTable-Column-TipKompanii-3"]' },
    content: {
      title: 'Тип компании',
      description: 'Тип компании для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BuyersTable-Filter-PoiskPoNaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Фильтрация данных по значению «Поиск по наименованию».'
    }
  }
];
