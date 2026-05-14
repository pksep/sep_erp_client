import { tablesEnumConfig } from '@pksep/zod-shared';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для страницы Металлообработка
 * @type Страница
 */
export const metalloworkingBaseTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Metalloworking-Main"]' },
    content: {
      title: 'Металлообработка',
      description:
        'Страница для управления производственными заданиями на этапе металлообработки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-DetalByOperation"]' },
    content: {
      title: 'Детали по операциям',
      description:
        'Просмотр списка деталей с разбивкой по технологическим операциям, позволяющий увидеть детальный статус каждой операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-OrderFilter"]' },
    content: {
      title: 'Фильтр заказов',
      description:
        'Выбор конкретного заказа (покупателя или внутреннего) для отображения связанных с ним производственных заданий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрация списка по родительскому изделию или узлу, в состав которого входит деталь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ExecutorFilter"]' },
    content: {
      title: 'Исполнитель',
      description:
        'Фильтрация заданий по сотруднику, назначенному исполнителем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-Settings"]' },
    content: {
      title: 'Конфигурация таблицы',
      description: 'Настройка видимости и позиций колонок таблицы.'
    }
  }
];

export const metalloworkingTableFixedTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-TotalCheckbox"]'
    },
    content: {
      title: 'Выбрать все',
      description: 'Выделение всех отображаемых строк в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Popover"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'Быстрый доступ к дополнительным действиям с позицией (заказы, документы, примечания).'
    }
  }
];

export const metalloworkingColumnTourByField: Partial<
  Record<tablesEnumConfig, TourStep>
> = {
  [tablesEnumConfig.number]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в текущем списке.'
    }
  },
  [tablesEnumConfig.image]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Image"]' },
    content: {
      title: 'Изображение',
      description:
        'Превью чертежа или фотографии детали. Нажмите для просмотра в полном размере.'
    }
  },
  [tablesEnumConfig.designation]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Уникальный номер или код детали (артикул).'
    }
  },
  [tablesEnumConfig.name]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Название детали. Нажмите на название, чтобы открыть карточку детали с полной информацией.'
    }
  },
  [tablesEnumConfig.calculatedCreateTime]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-calculatedCreateTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Дата и время, к которому деталь должна быть готова согласно  производственному плану.'
    }
  },
  [tablesEnumConfig.calculateNeedsTime]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-calculateNeedsTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Прогнозируемая дата завершения изготовления, основанная на текущем прогрессе и нормативах.'
    }
  },
  [tablesEnumConfig.orderedByProduction]: {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingTable-HeadRow-OrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description:
        'Количество деталей, которое необходимо изготовить в рамках текущего производственного задания.'
    }
  },
  [tablesEnumConfig.ordered]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Ordered"]'
    },
    content: {
      title: 'Заказано на производстве',
      description: 'Общее количество заказанных деталей.'
    }
  },
  [tablesEnumConfig.dateShipment]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-DateShipment"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description:
        'Дата, когда готовая продукция должна быть отгружена заказчику или на склад.'
    }
  },
  [tablesEnumConfig.workpieceParameters]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Workpieces"]'
    },
    content: {
      title: 'Параметры заготовки',
      description:
        'Информация о материале и размерах заготовки, необходимой для производства.'
    }
  },
  [tablesEnumConfig.material]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Material"]'
    },
    content: {
      title: 'Материал',
      description: 'Марка или тип материала детали.'
    }
  },
  [tablesEnumConfig.operationsLength]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Operation"]'
    },
    content: {
      title: 'Операции',
      description:
        'Список технологических операций. Нажмите для просмотра и управления статусами операций.'
    }
  },
  [tablesEnumConfig.readyInProcent]: {
    attachTo: {
      element: '[data-tour-id="MetalloworkingTable-HeadRow-Readiness"]'
    },
    content: {
      title: 'Готовность в %',
      description: 'Текущий прогресс выполнения задания в процентах.'
    }
  },
  [tablesEnumConfig.timeToProduction]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Time"]' },
    content: {
      title: 'Время на изготовление',
      description:
        'Нормативное время, отведенное на изготовление одной детали или всей партии.'
    }
  },
  [tablesEnumConfig.waste]: {
    attachTo: { element: '[data-tour-id="MetalloworkingTable-HeadRow-Waste"]' },
    content: {
      title: 'Отходы',
      description: 'Расчетное количество отходов (стружки) в килограммах.'
    }
  }
};

export const metalloworkingFooterTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ColumnButton"]' },
    content: {
      title: 'Настройка столбцов',
      description:
        'Позволяет скрыть или показать определенные столбцы в таблице для удобства просмотра или печати.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-PrintButton"]' },
    content: {
      title: 'Экспорт в EXCEL',
      description: 'Скачивание текущего списка заданий в формате Excel (.xlsx).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Metalloworking-ArchiveButton"]' },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранных завершенных заданий в архив. Доступно только при наличии соответствующих прав.'
    }
  }
];

export const metalloworkingTour: TourStep[] = [
  ...metalloworkingBaseTour,
  ...metalloworkingTableFixedTour,
  ...Object.values(metalloworkingColumnTourByField),
  ...metalloworkingFooterTour
].filter((step): step is TourStep => Boolean(step));
