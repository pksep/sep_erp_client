import type { TourStep } from '@/stores/onboarding';

/**
 * @title Резка круга профиля
 * @type Страница
 */
export const cuttingCircleTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CuttingCircle-Main"]' },
    content: {
      title: 'Резка круга профиля',
      description: 'Основные элементы страницы «Резка круга профиля».'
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
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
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
      description: 'Создание отметки выполнения по операции.'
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
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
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
      description: 'созданное кол-во отметок по текущей операции'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-OstalosSht-15"]'
    },
    content: {
      title: 'Осталось, шт',
      description: 'оставшееся к работе кол-во отметок по текущей операции'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableOperation-Column-NormaVremeniChMin-16"]'
    },
    content: {
      title: 'Норма времени ч/мин',
      description:
        'Стандартная формула времени для текущей операции ТП сущности. `Кол-во = "Заказано на складе"`.'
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
        'Стандартная формула времени для текущей операции ТП сущности. `Кол-во = кол-во сделанных по текущей операции отметок`.'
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
