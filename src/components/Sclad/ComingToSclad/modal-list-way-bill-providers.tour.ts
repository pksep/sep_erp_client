import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalListWaybillProviders"]';

/**
 * @title Список поставщиков
 * @type Modal
 */
export const modalListWayBillProvidersTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Список поставщиков',
      description: 'В карточке выбирают поставщика для приходной накладной.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListWaybillProviders-Table"]`
    },
    content: {
      title: 'Таблица поставщиков',
      description:
        'В таблице показаны компании, доступные для оформления прихода от поставщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Выбор поставщика',
      description:
        'Флажок отмечает одного поставщика. Выбор другой строки заменяет предыдущий.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Column-Naimenovanie-2"]`
    },
    content: {
      title: 'Наименование',
      description: 'Название компании-поставщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Column-TipKompanii-3"]`
    },
    content: {
      title: 'Тип компании',
      description: 'Типы, указанные в карточке компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Filter-PoiskPoNaimenovaniyu-1"]`
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по наименованию и ИНН поставщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListWaybillProviders-Button-Cancel"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает список без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListWaybillProviders-Button-Add"]`
    },
    content: {
      title: 'Добавить',
      description:
        'Подставляет поставщика в форму прихода. После выбора в форме доступны заказы этой компании.'
    }
  }
];
