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
      description:
        'Заказы на сборку и металлообработку, а также заказы у компаний-поставщиков. Здесь можно проверить состав, суммы, сроки и статус заказов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliers-Filter-CreationDate"]'
    },
    content: {
      title: 'Период',
      description:
        'Фильтрует по дате заказа за выбранный период в режимах «Сборка» и «Металлообработка». В режиме «Компания» фильтрует по дате создания заказа у поставщика.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderSuppliers-Filter-Filtr1-1"]' },
    content: {
      title: 'Статус',
      description:
        'Фильтрует по статусу: «В пути», «Отгружено» или «В архиве». В режиме «Компания» также доступен статус «Просрочено».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliers-Filter-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Несоответствие требуемой дате',
      description:
        'Фильтрует по дате ранее текущего момента: для сборки и металлообработки — по дате требуемой готовности склада, для компании — по планируемой дате прихода.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderSuppliers-Button-Sbrosit-1"]' },
    content: {
      title: 'Сбросить',
      description: 'Сброс всех установленных фильтров.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliers-SupplierType"]'
    },
    content: {
      title: 'Тип поставщика',
      description:
        'Фильтрует по типу поставщика: «Сборка», «Металлообработка» или «Компания».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="OrderSuppliersTable-Filter-PoiskPoOboznacheniyuNaimenovaniyuINomeruZakaza-1"]'
    },
    content: {
      title: 'Поиск',
      description:
        'Поиск по номеру заказа и наименованию позиции. В режимах «Сборка» и «Металлообработка» — также по обозначению; в режиме «Компания» — по альтернативному наименованию материала.'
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
      description: 'Дата создания заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-Postavschik-3"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Компания-поставщик либо подразделение «Сборка» или «Металлообработка». Нажмите на название компании, чтобы открыть её карточку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-SchetaIData-4"]'
    },
    content: {
      title: '№ счета и дата',
      description:
        'Для компании — номер счёта и дата создания заказа. Для сборки и металлообработки — дата заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-SummaRub-5"]'
    },
    content: {
      title: 'Сумма, руб',
      description:
        'Сумма заказа у компании в рублях. Для заказов сборки и металлообработки отображается 0.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-Stolbec6-6"]'
    },
    content: {
      title: 'Дата требуемой готовности склада / Планируемая дата прихода',
      description:
        'В режимах «Сборка» и «Металлообработка» — самая поздняя дата требуемой готовности склада среди позиций заказа. В режиме «Компания» — планируемая дата прихода заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliersTable-Column-Status-7"]'
    },
    content: {
      title: 'Статус',
      description: 'Текущий статус заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение изделия, сборки или детали в составе заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование заказанной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Ei-3"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения заказанной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Tip-4"]' },
    content: {
      title: 'Тип',
      description:
        'Тип позиции заказа: изделие, сборка, деталь, материал, оборудование, инструмент или инвентарь.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-KolVo-5"]' },
    content: {
      title: 'Кол-во',
      description:
        'Количество, заказанное у производства. Для компании — количество, которое осталось получить; для полностью полученного заказа — заказанное количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Primechanie-6"]' },
    content: {
      title: 'Примечание',
      description: 'Примечание к позиции заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Summa-7"]' },
    content: {
      title: 'Сумма',
      description:
        'Сумма позиции заказа у компании. Для заказов сборки и металлообработки отображается 0.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderSuppliers-Button-SozdatZakaz-2"]'
    },
    content: {
      title: 'Создать заказ',
      description:
        'Открывает выбор нового заказа: у поставщика, на сборку, изделие или детали.'
    }
  }
];
