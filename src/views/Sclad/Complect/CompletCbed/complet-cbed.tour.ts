import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплектация сборок на план
 * @type Страница
 */
export const completCbedTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CompletCbed-Main"]' },
    content: {
      title: 'Комплектация сборок на план',
      description: 'Основные элементы страницы «Комплектация сборок на план».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompletCbed-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр 1',
      description: 'Фильтрация данных по значению «Фильтр 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompletCbed-Filter-Filtr2-2"]' },
    content: {
      title: 'Фильтр 2',
      description: 'Фильтрация данных по значению «Фильтр 2».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-NomerPz-3"]' },
    content: {
      title: 'Номер ПЗ',
      description: 'Номер производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Oboznachenie-5"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Naimenovanie-6"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-ZakazanoNaSklade-7"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        '`"Кол-во сущностей на заказ" - "Оприходованное по заказу кол-во"`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-NachaloRabot-8"]'
    },
    content: {
      title: 'Начало работ',
      description:
        'Начало работ это самая ранняя начало работ на самое раннее производственное задание, на самой первой операции этой сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-GotovnostKKomplektacii-9"]'
    },
    content: {
      title: 'Готовность к комплектации',
      description: 'Готовность к комплектации для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-DataPlanovoiOtgruzki-10"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-GotovoKKomplektacii-11"]'
    },
    content: {
      title: 'Готово к комплектации',
      description: 'кол-во по текущей сущности, готовое к комплектации'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-GotovoKKomplektacii-12"]'
    },
    content: {
      title: 'Готово к комплектации',
      description: 'кол-во по текущей сущности, готовое к комплектации'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Status-13"]' },
    content: {
      title: 'Статус',
      description:
        '`(кол-во сделанных по текущей операции отметок / "Заказано на складе") * 100%`'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Deficity-14"]' },
    content: {
      title: 'Дефициты',
      description: 'дефицит сборочной единицы'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableComplect-Column-UrovenGotovnostiKKomplektacii-15"]'
    },
    content: {
      title: 'Уровень готовности к комплектации',
      description: '("собрано" / "Потребность по ЗС") \\* 100'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-SdelanoSht-16"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'собрано'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-OstalosSht-17"]'
    },
    content: {
      title: 'Осталось, шт',
      description: '"Потребность по ЗС" - "оприходовано по ЗС" - "собрано"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-OstalosSdelatPoPz-18"]'
    },
    content: {
      title: 'Осталось сделать по ПЗ',
      description: 'Осталось сделать по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Kommentarii-19"]'
    },
    content: {
      title: 'Комментарии',
      description: 'Комментарии к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Stolbec20-20"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Nabory-21"]' },
    content: {
      title: 'Наборы',
      description: 'Наборы для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-DataIspolneniya-22"]'
    },
    content: {
      title: 'Дата исполнения',
      description: 'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-KolVoSobrano-23"]'
    },
    content: {
      title: 'Кол-во, собрано',
      description: 'Кол-во, собрано для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Ispolnitel-24"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'Фильтрация по назначенному исполнителю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Stolbec25-25"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableComplect-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description:
        'Фильтрация данных по значению «Поиск по обозначению и наименованию».'
    }
  }
];
