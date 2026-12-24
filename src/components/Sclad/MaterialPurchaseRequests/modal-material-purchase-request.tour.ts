import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заявка на закупку
 * @type Modal
 */
export const modalMaterialPurchaseRequestTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-Main"]'
    },
    content: {
      title: 'Заявка на закупку',
      description:
        'В карточке составляют заявку на закупку, указывают количество материалов и сравнивают цены поставщиков.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-Creator"]'
    },
    content: {
      title: 'Создатель заявки',
      description: 'Сотрудник, который создал сохранённую заявку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-Name"]'
    },
    content: {
      title: 'Название заявки',
      description: 'Название, под которым заявку можно найти в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-ToggleCatalog"]'
    },
    content: {
      title: 'Добавить материалы',
      description:
        'Открывает каталог материалов для дополнения сохранённой заявки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-Catalog"]'
    },
    content: {
      title: 'Каталог материалов',
      description:
        'Список материалов для добавления в заявку. Материалы можно отобрать по типу, подтипу и дефициту.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-ChooseMaterial"]'
    },
    content: {
      title: 'Выбрать',
      description:
        'Добавляет отмеченный в каталоге материал в таблицу «Выбранные позиции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequestEditor-Positions"]'
    },
    content: {
      title: 'Выбранные позиции',
      description:
        'В таблице показаны материалы заявки, их количество, поставщики и цены за единицу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Export"]' },
    content: {
      title: 'Скачать Excel',
      description:
        'Выгружает материалы заявки, указанное количество и цены поставщиков. При выборе поставщика в файл попадают только его материалы и цены.'
    }
  }
];
