import type { TourStep } from '@/stores/onboarding';

/**
 * @title Скомплектованные наборы
 * @type Страница
 */
export const complectKitTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Main"]' },
    content: {
      title: 'Скомплектованные наборы',
      description: 'Основные элементы страницы «Скомплектованные наборы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Filter-Filtr1-1"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Filter-Sborschik-2"]' },
    content: {
      title: 'Сборщик:',
      description: 'Фильтрация данных по значению «Сборщик:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Filter-PoNaboram-3"]' },
    content: {
      title: 'По наборам:',
      description: 'Фильтрация данных по значению «По наборам:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Izobrazhenie-3"]' },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Tip-4"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Oboznachenie-5"]' },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Naimenovanie-6"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование СБ или изделия открывает карточку. Иконка внизу ячейки показывает количество операций и открывает производственный путь.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-ZakazanoNaSklade-7"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-NachaloRabot-8"]' },
    content: {
      title: 'Начало работ',
      description:
        'Начало работ это самая ранняя начало работ на самое раннее производственное задание, на самой первой операции этой сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectKit-Column-RaschetnayaDataIzgotovleniya-9"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description: 'Расчётная дата изготовления для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-DataPlanovoiOtgruzki-10"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Sobrano-11"]' },
    content: {
      title: 'Собрано',
      description: 'скомплектовано по текущей сборке'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Kommentarii-12"]' },
    content: {
      title: 'Комментарии',
      description: 'Комментарии к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Stolbec13-13"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Nabory-14"]' },
    content: {
      title: 'Наборы',
      description: 'Наборы для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-InformaciyaOSborkeNabora-15"]'
    },
    content: {
      title: 'Информация о сборке набора',
      description: 'Информация о сборке набора для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-OstalosSobrat-16"]'
    },
    content: {
      title: 'Осталось собрать',
      description: '"Потребность по ЗС" - "оприходовано по ЗС" - "собрано"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-NaSklade-17"]' },
    content: {
      title: 'На складе',
      description: '"собрано" - "передано на склад"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-PeredanoNaSborku-18"]'
    },
    content: {
      title: 'Передано на сборку',
      description: 'переданное на сборку кол-во'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-OstalosPeredat-19"]'
    },
    content: {
      title: 'Осталось передать',
      description: 'не переданное на сборку кол-во'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-KolVo-20"]' },
    content: {
      title: 'Кол-во',
      description: 'скомплектованное кол-во по конкретному набору'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Zakaza-21"]' },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-Komplektacii-22"]'
    },
    content: {
      title: '№ Комплектации',
      description: '№ Комплектации для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Sotrudnik-23"]' },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectKit-Filter-PoiskPoOboznacheniyuINaimenovaniyu-4"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description:
        'Фильтрация данных по значению «Поиск по обозначению и наименованию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Button-PokazatVseNabory-1"]'
    },
    content: {
      title: 'Показать все наборы',
      description: 'Выполняет действие «Показать все наборы».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Button-Raskomplektovat-2"]'
    },
    content: {
      title: 'Раскомплектовать',
      description: 'Выполняет действие «Раскомплектовать».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Button-PeredatNaSborku-3"]'
    },
    content: {
      title: 'Передать на сборку',
      description: 'Выполняет действие «Передать на сборку».'
    }
  }
];
