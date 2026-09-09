import type { TourStep } from '@/stores/onboarding';

/**
 * @title Операции металлообработки
 * @type Страница
 */
export const operationMetallTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="OperationMetall-Main"]' },
    content: {
      title: 'Операции металлообработки',
      description: 'Основные элементы страницы «Операции металлообработки».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperationBody-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperationBody-Filter-Filtr2-2"]'
    },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperationBody-Filter-Status-3"]'
    },
    content: {
      title: 'Статус:',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperationBody-Button-StolbcyDlyaPechati-1"]'
    },
    content: {
      title: 'Столбцы для печати',
      description: 'Выполняет действие «Столбцы для печати».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperationBody-Button-EksportVExcel-2"]'
    },
    content: {
      title: 'Экспорт в EXCEL',
      description: 'Выполняет действие «Экспорт в EXCEL».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperationBody-Button-SformirovatZayavku-3"]'
    },
    content: {
      title: 'Сформировать заявку',
      description: 'Выполняет действие «Сформировать заявку».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableOperation-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableOperation-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableOperation-Column-Element-3"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-SozdatOtmetku-4"]'
    },
    content: {
      title: 'Создать отметку',
      description: 'Создать отметку для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-Izobrazhenie-5"]'
    },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-Oboznachenie-6"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-Naimenovanie-7"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-ZakazanoNaSklade-8"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        '`"Кол-во сущностей на заказ" - "Оприходованное по заказу кол-во"`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-GotovnostKKomplektacii-9"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description: 'Готовность к комплектации для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-ParametryZagotovki-10"]'
    },
    content: {
      title: 'Параметры заготовки',
      description: 'Параметры заготовки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-Zagotovka-11"]'
    },
    content: {
      title: 'Заготовка',
      description: 'Параметры используемой заготовки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableOperation-Column-PredyduschayaOperaciya-12"]'
    },
    content: {
      title: 'Предыдущая операция',
      description: 'Предыдущая операция для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableOperation-Column-Status-13"]' },
    content: {
      title: 'Статус',
      description: 'Фильтрация списка изделий по статусу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-SdelanoSht-14"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'сделаное кол-во отметок по текущей операции'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-OstalosSht-15"]'
    },
    content: {
      title: 'Осталось, шт',
      description: 'оставшееся кол-во отметок по текущей операции'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-NormaVremeniChMin-16"]'
    },
    content: {
      title: 'Норма времени ч/мин',
      description:
        'стандартная формула расчета времени, где за время берем текущую операцию, а за кол-во "заказано на складе"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-DataIspolneniya-17"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-Ispolnitel-18"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'Фильтрация по назначенному исполнителю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-OtrabotanoChMin-19"]'
    },
    content: {
      title: 'Отработано ч/мин',
      description:
        'сумма времен, считающихся по стандартной формуле расчета времени, где за время берем текущую операцию, а за кол-во кол-во по отметке'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-SleduschayaOperaciya-20"]'
    },
    content: {
      title: 'Следующая операция',
      description:
        'Информация о следующей операции в ТП: название и кол-во сделанных по ней отметок.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableOperation-Filter-PoiskPoOboznacheniyuNaimenovaniyuIZagotovke-1"]'
    },
    content: {
      title: 'Поиск по обозначению, наименованию и заготовке',
      description:
        'Фильтрация данных по значению «Поиск по обозначению, наименованию и заготовке».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableOperation-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableZag-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableZag-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialInformation-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialInformation-Field-Otsutstvuet-1"]'
    },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialInformation-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  }
];
