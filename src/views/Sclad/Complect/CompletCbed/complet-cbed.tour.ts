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
      title: 'Фильтр по заказу',
      description:
        'Фильтрует по <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">заказам склада и покупателей</a> из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompletCbed-Filter-Filtr2-2"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрует по <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">родительским изделиям, сборкам или деталям</a> и показывает дочерние ПЗ на их комплектующие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompletCbed-Switch-AllKits"]' },
    content: {
      title: 'Все наборы',
      description: 'Показывает все наборы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CompletCbed-Switch-ChangedKits"]' },
    content: {
      title: 'Измененные наборы',
      description: 'Показывает измененные наборы и их количество.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableComplect-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сборочных единиц.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Stolbec1-1"]' },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступны «Список заказов» и «Дефициты».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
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
      description: 'Превью сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Oboznachenie-5"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Naimenovanie-6"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-ZakazanoNaSklade-7"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-OrderedByProductionTask"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Количество сборочных единиц, заказанное по этому ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-NachaloRabot-8"]'
    },
    content: {
      title: 'Начало работ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#start-time-by-operation" target="_blank" rel="noopener noreferrer" class="link">Дата</a> и время начала первой операции по ПЗ в этой строке. Если у строки нет ПЗ или у операции не задано начало, показывается прочерк.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-StartTimeDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer" class="link">Разница</a> между началом первой операции и самой поздней расчётной датой готовности дефицитных комплектующих первого уровня по этому ПЗ, в рабочих часах. Плюс — запас времени, минус — опоздание.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer" class="link">Разница</a> между расчётным началом и началом работ по первой операции, в рабочих часах.<br /><br />Формула: Расчётное начало работ − Начало работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-RequiredTime"]' },
    content: {
      title: 'Требуемое время готовности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time-by-operation" target="_blank" rel="noopener noreferrer" class="link">Дата и время</a>, к которым первая операция по ПЗ в этой строке должна быть завершена. Срок определяется потребностью следующей операции, родительского ПЗ или связанного заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-CalculatedCreateTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        'Дата и время, когда по расчёту завершится первая операция по ПЗ в этой строке. К началу работ прибавляется время выполнения операции с учётом количества по ПЗ и рабочего календаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer" class="link">Разница</a> между требуемым временем готовности и расчётной датой изготовления по первой операции, в рабочих часах. Плюс — запас времени, минус — опоздание.<br /><br />Требуемое время готовности − Расчётная дата изготовления.'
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
      description: 'Готовое к комплектации количество сборочных единиц.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableComplect-Column-Deficity-14"]' },
    content: {
      title: 'Дефициты',
      description: 'Дефицит сборочной единицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableComplect-Column-UrovenGotovnostiKKomplektacii-15"]'
    },
    content: {
      title: 'Уровень готовности к комплектации',
      description:
        'Средний процент покрытия потребности по комплектующим для этой строки. Для каждого комплектующего свободный остаток делится на потребность и умножается на 100%.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-SdelanoSht-16"]'
    },
    content: {
      title: 'Сделано, шт',
      description: 'Количество скомплектованных сборочных единиц.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-OstalosSht-17"]'
    },
    content: {
      title: 'Осталось, шт',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#%D1%81%D1%82%D1%80%D0%B0%D0%BD%D0%B8%D1%86%D0%B0-%D0%BA%D0%BE%D0%BC%D0%BF%D0%BB%D0%B5%D0%BA%D1%82%D0%B0%D1%86%D0%B8%D1%8F-%D1%81%D0%B1%D0%BE%D1%80%D0%BE%D0%BA-%D0%BD%D0%B0-%D0%BF%D0%BB%D0%B0%D0%BD" target="_blank" rel="noopener noreferrer">Количество</a> сборочных единиц, которые нужно скомплектовать.'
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
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны «Примечание» и «История изменения».'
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
      description: 'Фактическая дата комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-KolVoSobrano-23"]'
    },
    content: {
      title: 'Количество, собрано',
      description: 'Количество, собрано для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableComplect-Column-Ispolnitel-24"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'Исполнитель, который выполнил комплектацию.'
    }
  }
];
