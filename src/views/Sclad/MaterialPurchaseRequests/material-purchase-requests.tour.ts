import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заявки на закупку
 * @type Страница
 */
export const materialPurchaseRequestsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Main"]' },
    content: {
      title: 'Заявки на закупку',
      description:
        'На странице создаются и открываются заявки на закупку. В заявке отображаются поставщики, цена за единицу и дата последнего фактического прихода.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Export"]' },
    content: {
      title: 'Выгрузка в Excel',
      description:
        'Выгружает таблицу материалов и поставщиков. При выборе поставщика в файл попадают его материалы и история их поставок.'
    }
  }
];
