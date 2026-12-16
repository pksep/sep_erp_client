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
        'Фильтрует по <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">заказам склада и покупателей</a> из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Filter-Sborschik-2"]' },
    content: {
      title: 'Фильтр по сборщику',
      description: 'Фильтрует по выбранному сборщику.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Filter-PoNaboram-3"]' },
    content: {
      title: 'Фильтр по наборам',
      description:
        'Фильтрует по состоянию набора. Можно показать наборы, которые ещё не переданы на производство или отгружены частично.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Switch-AllKits"]' },
    content: {
      title: 'Все наборы',
      description: 'Показывает все наборы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Switch-ChangedKits"]' },
    content: {
      title: 'Измененные наборы',
      description: 'Показывает измененные наборы и их количество.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectKit-Filter-PoiskPoOboznacheniyuINaimenovaniyu-4"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Stolbec1-1"]' },
    content: {
      title: 'Выбор сущности',
      description: 'Отметьте нужную сущность в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Izobrazhenie-3"]' },
    content: {
      title: 'Изображение',
      description: 'Изображение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Tip-4"]' },
    content: {
      title: 'Тип',
      description: 'Тип сущности — сборочная единица или изделие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Oboznachenie-5"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ComplectKit-Column-Naimenovanie-6"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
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
        'Самая ранняя <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time" target="_blank" rel="noopener noreferrer" class="link">дата</a> начала работ на самое раннее производственное задание'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComplectKit-Column-RaschetnayaDataIzgotovleniya-9"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'По производственному пути это дата и время окончания последней операции: начало последней операции + время её выполнения.<br /><br />Сейчас в этом столбце отображается текущее время с учётом рабочего календаря.'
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
      description: 'Скомплектовано по текущей записи.'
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
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны «Примечание» и «Информация об отгрузке». Для изменённых наборов также доступно «Перенести в архив».'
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
    attachTo: { element: '[data-tour-id="ComplectKit-Column-KolVo-20"]' },
    content: {
      title: 'Количество',
      description: 'Скомплектованное количество для текущей записи.'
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
      element: '[data-tour-id="ComplectKit-Column-OstalosSobrat-16"]'
    },
    content: {
      title: 'Осталось собрать',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#%D1%81%D1%82%D1%80%D0%B0%D0%BD%D0%B8%D1%86%D0%B0-%D1%81%D0%BA%D0%BE%D0%BC%D0%BF%D0%BB%D0%B5%D0%BA%D1%82%D0%BE%D0%B2%D0%B0%D0%BD%D0%BD%D1%8B%D0%B5-%D0%BD%D0%B0%D0%B1%D0%BE%D1%80%D1%8B" target="_blank" rel="noopener noreferrer">Количество</a> наборов, которые осталось собрать по заказу склада.'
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
      description: 'Переданное на сборку количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Column-OstalosPeredat-19"]'
    },
    content: {
      title: 'Осталось передать',
      description: 'Не переданное на сборку количество.'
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
      description:
        'Кнопка становится доступна после выбора сущности. Нажмите её, чтобы открыть окно «Раскомплектовка».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComplectKit-Button-PeredatNaSborku-3"]'
    },
    content: {
      title: 'Передать на сборку',
      description:
        'Кнопка становится доступна после выбора сущности. Нажмите её, чтобы открыть окно «Передача на сборку».'
    }
  }
];
