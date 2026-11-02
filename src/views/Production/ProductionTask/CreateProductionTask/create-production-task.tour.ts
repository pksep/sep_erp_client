import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание производственного задания
 * @type Страница
 */
export const createProductionTaskTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-DueDate"]' },
    content: {
      title: 'Дата выполнения ПЗ',
      description:
        'Обед 13:00–13:30 МСК не входит в рабочее время. Выбранный срок внутри обеда переносится на 13:30; индивидуальная продолжительность смены задаётся отдельно на конкретный день.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-Main"]' },
    content: {
      title: 'Создание производственного задания',
      description:
        'Основные элементы страницы «Создание производственного задания».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateProductionTask-Button-SformirovatOperacii-1"]'
    },
    content: {
      title: 'Сформировать операции',
      description: 'Выполняет действие «Сформировать операции».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Field-VvediteOpisanie-1"]'
    },
    content: {
      title: 'Введите описание',
      description: 'Поле «Введите описание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Button-SohranitPz-2"]'
    },
    content: {
      title: 'Сохранить ПЗ',
      description: 'Выполняет действие «Сохранить ПЗ».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Button-Otmenit-3"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Button-DekompozirovatPz-4"]'
    },
    content: {
      title: 'Декомпозировать ПЗ',
      description: 'Выполняет действие «Декомпозировать ПЗ».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Stolbec3-3"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Element-4"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-NomerPzSborki-5"]'
    },
    content: {
      title: 'Номер ПЗ сборки',
      description: 'Номер ПЗ сборки для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Izobrazhenie-6"]' },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Tip-7"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Oboznachenie-8"]' },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Naimenovanie-9"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ZakazaPokupatelya-10"]'
    },
    content: {
      title: '№ Заказа покупателя',
      description:
        'Номер заказа покупателя. Формат: «№ ГГ-НННН /Р от ДД.ММ.ГГГГ», где ГГ — год, НННН — порядковый номер, Р — ревизия. Например: «№ 26-4397 /0 от 22.01.2026».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-TrebuemoeVremyaGotovnosti-11"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description: 'Требуемое время готовности для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ZakazanoNaSklade-12"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ZaplanirovanoPoPz-13"]'
    },
    content: {
      title: 'Запланировано по ПЗ',
      description: 'сумма всех заказов данной сущности в ПЗ'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-DostupnoKPlanirovaniyuPoPz-14"]'
    },
    content: {
      title: 'Доступно к планированию по ПЗ',
      description: 'Доступно к планированию по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Deficit-15"]' },
    content: {
      title: 'Дефицит',
      description: '`"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"`'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-DeficitPoZo-16"]' },
    content: {
      title: 'Дефицит по ЗО',
      description: 'Дефицит по ЗО для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-DeficitPoPz-17"]' },
    content: {
      title: 'Дефицит по ПЗ',
      description: 'Дефицит по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ObschiiDeficitPoPz-18"]'
    },
    content: {
      title: 'Общий дефицит по ПЗ',
      description: 'Общий дефицит по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-VremyaIzgotovleniya1ShtChMin-19"]'
    },
    content: {
      title: 'Время изготовления 1 шт ч/мин',
      description: 'сумма времен производства всех операций ТП текущей сущности'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-PotrebnostPoZo-20"]'
    },
    content: {
      title: 'Потребность по ЗО',
      description: 'Потребность по ЗО для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-SvobodnoeKolVo-21"]'
    },
    content: {
      title: 'Свободное кол-во',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-SvoeKolVo-22"]' },
    content: {
      title: 'СВОЕ кол-во',
      description: 'СВОЕ кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-VremyaIzgotovleniyaSvoeChMin-23"]'
    },
    content: {
      title: 'Время изготовления СВОЕ ч/мин',
      description: 'Время изготовления СВОЕ ч/мин для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск по обозначению и наименованию',
      description:
        'Фильтрация данных по значению «Поиск по обозначению и наименованию».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PageSteps-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PageSteps-Button-Deistvie2-2"]' },
    content: {
      title: 'Действие 2',
      description: 'Выполняет действие «Действие 2».'
    }
  }
];
