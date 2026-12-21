import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заказано/в пути
 * @type Страница
 * Общие описания: erp_docs/src/guide/glossary.md и guide/formulas/0001-formulas.md.
 * Фильтры и экспорт: тур страницы «Приход на склад от поставщиков и производства».
 * Реквизиты: туры «Заказаны у поставщиков» и «Заказ поставщику».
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
    attachTo: { element: '[data-tour-id="OrderToWay-Filter-CreationDate"]' },
    content: {
      title: 'Дата создания',
      description:
        'Фильтрует список заказов по выбранному периоду дат создания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWay-Switch-OrderType"]' },
    content: {
      title: 'Тип заказа',
      description:
        'Переключает список заказов по типу: Сборка, Металлообработка и Компания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWayTable-Filter-Filtr1-1"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по номеру заказа, обозначению и наименованию.'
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
      description: 'Порядковый номер строки в таблице.'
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
      description: 'Дата создания заказа.'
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
      description:
        'Номер и дата счёта поставщика. Для заказов склада отображается дата создания заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersSum-7"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях. Для заказов склада не реализовано.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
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
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-KolVo-5"]' },
    content: {
      title: 'Кол-во',
      description:
        'Заказанное кол-во по ЗП и по ЗС. Для заказа поставщику отображается оставшееся к приходу количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Primechanie-6"]' },
    content: {
      title: 'Примечание',
      description: 'Примечание к позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Summa-7"]' },
    content: {
      title: 'Сумма',
      description:
        'Сумма позиции заказа у поставщика. Для заказов склада не реализовано.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWay-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderToWay-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  }
];
