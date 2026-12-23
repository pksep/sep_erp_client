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
        'Список сохранённых заявок на закупку материалов. Название заявки открывает окно редактирования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequests-CreationDate"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Фильтрует по дате создания заявки за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Search"]' },
    content: {
      title: 'Поиск по заявкам',
      description: 'Поиск по названию и номеру заявки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Create"]' },
    content: {
      title: 'Создать заявку',
      description: 'Открывает форму новой заявки на закупку материалов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequests-ArchiveFilter"]'
    },
    content: {
      title: 'Показать архив',
      description: 'Фильтрует список по архивным заявкам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Archive"]' },
    content: {
      title: 'Архив',
      description: 'Открывает подтверждение переноса выбранных заявок в архив.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Restore"]' },
    content: {
      title: 'Восстановить',
      description: 'Открывает подтверждение восстановления выбранных заявок.'
    }
  }
];
