import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заказано/в пути
 * @type Страница
 */
export const orderToWayTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OrderToWay-Main"]' },
    content: {
      title: 'Заказано/в пути',
      description: 'Основные элементы страницы «Заказано/в пути».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWay-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWayTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWayTable-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersNumber-3"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersDatacreate-4"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersProvider-5"]'
    },
    content: {
      title: 'Поставщик',
      description: 'Поставщик по текущему заказу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersNumberwaybillanddate-6"]'
    },
    content: {
      title: '№ счёта и дата',
      description: '№ счёта и дата для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersSum-7"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWayTable-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Ei-3"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Tip-4"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-KolVo-5"]' },
    content: {
      title: 'Кол-во',
      description: 'Заказанное кол-во по ЗП и по ЗС'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Primechanie-6"]' },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Summa-7"]' },
    content: {
      title: 'Сумма',
      description: 'не реализовано'
    }
  }
];
