import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заказаны у поставщиков
 * @type Страница
 */
export const orderSuppliersTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OrderSuppliers-Main"]' },
    content: {
      title: 'Заказаны у поставщиков',
      description: 'Основные элементы страницы «Заказаны у поставщиков».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderSuppliers-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderSuppliers-Button-Sbrosit-1"]' },
    content: {
      title: 'Сбросить',
      description: 'Выполняет действие «Сбросить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliers-Button-SozdatZakaz-2"]'
    },
    content: {
      title: 'Создать заказ',
      description:
        'Создание заказа для выбранных позиций (требуется выбор строк в таблице).'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-Zakaza-1"]'
    },
    content: {
      title: '№ Заказа',
      description:
        'Номер заказа. Двойной клик по строке открывает карточку заказа; для поставщика в ней доступны файлы и общее примечание. Общее примечание также отображается при наведении на строку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-DataSozdaniya-2"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-Postavschik-3"]'
    },
    content: {
      title: 'Поставщик',
      description: 'Поставщик по текущему заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-SchetaIData-4"]'
    },
    content: {
      title: '№ счета и дата',
      description: 'Номер и дата счёта поставщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-SummaRub-5"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-Status-7"]'
    },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderSuppliersTable-Filter-PoiskPoOboznacheniyuNaimenovaniyuINomeruZakaza-1"]'
    },
    content: {
      title: 'Поиск по обозначению, наименованию и номеру заказа',
      description:
        'Фильтрация данных по значению «Поиск по обозначению, наименованию и номеру заказа».'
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
      description: '"Заказано на складе" по текущему ЗС'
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
