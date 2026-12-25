import type { TourStep } from '@/stores/onboarding';

/**
 * @title Прикрепить заявку
 * @type Modal
 */
export const materialPurchaseRequestPickerTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Main"]' },
    content: {
      title: 'Прикрепить заявку',
      description: 'В окне выбирают заявки на закупку для заказа поставщика.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Table"]' },
    content: {
      title: 'Таблица заявок',
      description: 'Показывает заявки, которые можно использовать в заказе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Selection"]' },
    content: {
      title: 'Выбор заявок',
      description:
        'Флажком отмечают заявки для прикрепления. У уже прикреплённых заявок флажок отмечен и недоступен.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Number"]' },
    content: {
      title: '№ заявки',
      description: 'Номер, присвоенный заявке при создании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Открывает карточку заявки по её названию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Creator"]' },
    content: {
      title: 'Создатель заявки',
      description: 'Сотрудник, который создал сохранённую заявку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Archive"]' },
    content: {
      title: 'В архив',
      description:
        'Открывает подтверждение архивации заявки. Действие доступно для ещё не прикреплённых заявок при наличии права на архивирование.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Search"]' },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по названию и номеру заявки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-LoadMore"]' },
    content: {
      title: 'Показать ещё',
      description: 'Добавляет к списку следующую страницу заявок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Close"]' },
    content: {
      title: 'Закрыть',
      description: 'Закрывает окно и возвращает к заказу поставщика.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PurchaseRequestPicker-Attach"]' },
    content: {
      title: 'Прикрепить заявку',
      description:
        'Добавляет в заказ материалы и количество из отмеченных заявок.'
    }
  }
];
