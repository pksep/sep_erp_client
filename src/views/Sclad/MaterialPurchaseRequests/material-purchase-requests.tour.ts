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
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Reset"]' },
    content: {
      title: 'Сбросить',
      description: 'Очищает поиск и фильтр по дате создания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequests-ArchiveFilter"]'
    },
    content: {
      title: 'Показать архив',
      description: 'Фильтрует по архивным заявкам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-List"]' },
    content: {
      title: 'Таблица заявок',
      description: 'Показывает заявки, которые соответствуют фильтрам и поиску.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequests-Selection"]'
    },
    content: {
      title: 'Выбор заявок',
      description: 'Отмечает заявки для действий под таблицей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Number"]' },
    content: {
      title: '№ заявки',
      description: 'Номер, присвоенный заявке при создании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Открывает карточку заявки по её названию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Creator"]' },
    content: {
      title: 'Создатель заявки',
      description: 'Сотрудник, который создал сохранённую заявку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequests-CreatedAt"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата первого сохранения заявки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MaterialPurchaseRequests-UpdatedAt"]'
    },
    content: {
      title: 'Дата изменения',
      description: 'Дата последнего изменения заявки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-Search"]' },
    content: {
      title: 'Поиск по названию и номеру заявки',
      description: 'Поиск по названию и номеру заявки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="MaterialPurchaseRequests-LoadMore"]' },
    content: {
      title: 'Показать ещё',
      description: 'Добавляет к списку следующую страницу заявок.'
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
      element: '[data-tour-id="MaterialPurchaseRequests-CreateOrder"]'
    },
    content: {
      title: 'Сформировать заказ поставщика',
      description:
        'Открывает заказ поставщика с материалами из выбранных заявок.'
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
