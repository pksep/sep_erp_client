import type { TourStep } from '@/stores/onboarding';

/**
 * @title Склад
 * @type Страница
 */
export const scladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Sclad-Main"]' },
    content: {
      title: 'Склад',
      description:
        'Страница объединяет разделы для контроля дефицитов, заказов, комплектации, отгрузок, онлайн-табло и анализа складских операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-Menu-deficits"]' },
    content: {
      title: 'Дефициты',
      description: 'Разделы для контроля дефицита сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-Menu-orders"]' },
    content: {
      title: 'Заказы и приходы',
      description:
        'Разделы для работы с заявками на закупку, заказами у поставщиков, позициями в пути, приходами на склад и заказами производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-Menu-complectation"]' },
    content: {
      title: 'Комплектация',
      description:
        'Разделы для комплектации сущностей по производственному плану и работы с наборами.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-Menu-shipments"]' },
    content: {
      title: 'Отгрузки и расходы',
      description:
        'Разделы для учёта расхода со склада, работы с задачами на отгрузку и просмотра отгруженных заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-Menu-online-boards"]' },
    content: {
      title: 'Онлайн табло',
      description:
        'Разделы для отображения текущего состояния склада и производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-Menu-analysis"]' },
    content: {
      title: 'Анализ',
      description:
        'Разделы для контроля остатков, ревизий, движения позиций, стеллажей и истории действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-deficitizd"]' },
    content: {
      title: 'Дефицит продукции',
      description: 'Открывает список изделий с дефицитом на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-deficitcbed"]' },
    content: {
      title: 'Дефицит сборочных единиц',
      description: 'Открывает список сборочных единиц с дефицитом на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-deficitdetal"]' },
    content: {
      title: 'Дефицит деталей',
      description: 'Открывает список деталей с дефицитом на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-deficitmaterial"]' },
    content: {
      title: 'Дефицит материалов',
      description: 'Открывает список материалов с дефицитом на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Sclad-MenuItem-material-purchase-requests"]'
    },
    content: {
      title: 'Заявки на закупку',
      description:
        'Открывает страницу заявок для сравнения поставщиков и создания поставок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-ordersuppliers"]' },
    content: {
      title: 'Заказаны у поставщиков',
      description:
        'Открывает заказы склада и заказы, оформленные у поставщиков.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-ordertoway"]' },
    content: {
      title: 'Заказано / в пути',
      description: 'Открывает заказы, которые находятся в статусе «В пути».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-comingsclad"]' },
    content: {
      title: 'Приход на склад',
      description: 'Открывает приход на склад от поставщиков и производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Sclad-MenuItem-metalloworkingsclad"]'
    },
    content: {
      title: 'Заказ склада на металлообработку',
      description: 'Открывает заказы склада на металлообработку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-assemblysclad"]' },
    content: {
      title: 'Заказ склада на сборку',
      description: 'Открывает заказы склада на сборку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-complectmetall"]' },
    content: {
      title: 'Комплектация металлообработки',
      description: 'Открывает задания на комплектацию металлообработки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-completcbed"]' },
    content: {
      title: 'Комплектация сборок на план',
      description: 'Открывает комплектацию сборочных единиц.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-complect-kit"]' },
    content: {
      title: 'Скомплектованные наборы',
      description: 'Открывает список скомплектованных наборов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-complectizd"]' },
    content: {
      title: 'Комплектация изделий на план',
      description: 'Открывает комплектацию изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-consumptionsclad"]' },
    content: {
      title: 'Расход со склада',
      description: 'Открывает учёт расхода позиций со склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-issuetopull"]' },
    content: {
      title: 'Задачи на отгрузку',
      description: 'Открывает задачи, которые требуется подготовить к отгрузке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-ordercomplit"]' },
    content: {
      title: 'Отгруженные заказы',
      description: 'Открывает список заказов с выполненной отгрузкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Sclad-MenuItem-sclad-online-board"]'
    },
    content: {
      title: 'Онлайн табло склада',
      description: 'Открывает онлайн-табло с текущими данными склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Sclad-MenuItem-sclad-board-production"]'
    },
    content: {
      title: 'Онлайн табло по производственным заказам',
      description:
        'Открывает онлайн-табло с текущими данными по производственным заказам.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-ostatokprod"]' },
    content: {
      title: 'Остатки продукции, сборок и деталей',
      description: 'Открывает остатки сущностей на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-revision"]' },
    content: {
      title: 'Ревизия',
      description: 'Открывает страницу для проведения ревизий и их историю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-movement-object"]' },
    content: {
      title: 'Движение продукции, сборок и деталей',
      description: 'Открывает учёт перемещения сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-racks"]' },
    content: {
      title: 'Стеллажи',
      description: 'Открывает справочник стеллажей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Sclad-MenuItem-actions"]' },
    content: {
      title: 'История действий',
      description: 'Открывает историю действий пользователей.'
    }
  }
];
