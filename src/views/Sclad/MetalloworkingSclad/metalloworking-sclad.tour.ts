import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Заказ склада на металлообработку
 * @type Страница
 * Описания и расчёты: erp_docs/src/guide/glossary.md и guide/formulas/0001-formulas.md.
 * Фильтры и действия: тур страницы «Металлообработка».
 */
export const metalloworkingScladTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-Main"]'
    },
    content: {
      title: 'Заказ склада на металлообработку',
      description:
        'Раздел отображает заказы склада на металлообработку и позволяет фильтровать, печатать и архивировать позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-DetalByOperation"]'
    },
    content: {
      title: 'Детали по операциям',
      description:
        'Список деталей с разбивкой по операциям и текущему состоянию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-OrderFilter"]'
    },
    content: {
      title: 'Фильтр по заказу',
      description:
        'Фильтрует по <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">заказам склада и заказам покупателей</a> из задач на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-ParentFilter"]'
    },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрует по выбранным <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">родительским изделиям, сборкам или деталям</a>, для которых нужны комплектующие.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-ExecutorFilter"]'
    },
    content: {
      title: 'Исполнитель',
      description: 'Фильтрует по назначенному исполнителю.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingSclad-WarehouseReadinessDateFilter"]'
    },
    content: {
      title: 'Несоответствие требуемой дате',
      description:
        'Фильтрует по несоответствию требуемой дате: оставляет позиции, у которых дата требуемой готовности склада ранее текущего момента.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-DiscontinuedFilter"]'
    },
    content: {
      title: 'Снято с производства',
      description: 'Фильтрует по деталям, снятым с производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-ResetFilters"]'
    },
    content: {
      title: 'Сбросить',
      description: 'Сброс всех установленных фильтров.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-Search"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Checkbox"]'
    },
    content: {
      title: 'Выбрать все',
      description: 'Выделение всех строк в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Popover"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Список заказов» и «Редактирование».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Number"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Image"]'
    },
    content: {
      title: 'Изображение',
      description: 'Изображение детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Name"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-HeadRow-WorkStartReadinessDelay"]'
    },
    content: {
      title: 'Просрочка готовности начала работ, чч:мм',
      description:
        'Значение в рабочих часах. Для первой операции: <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer">Начало первой операции − Самая поздняя расчётная готовность дефицитных комплектующих первого уровня</a>. Для второй и последующих операций: <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-work-start-readiness" target="_blank" rel="noopener noreferrer">Начало работ текущей операции − Расчётное окончание предыдущей операции</a>.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-CalculatedStartTimeDelay"]'
    },
    content: {
      title: 'Просрочка расчётного начала работ, чч:мм',
      description:
        'Просрочка начала работ по операции в рабочих часах: <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-calculated-start-time" target="_blank" rel="noopener noreferrer">Расчётное начало работ − Начало работ</a>.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-RequiredDate"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        'Требуемая дата на самое последнее производственное задание, дата требуемой готовности на операцию самой последней операции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingSclad-HeadRow-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Дата, к которой деталь должна быть готова для отгрузки на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-HeadRow-CalculatedNeedTime"]'
    },
    content: {
      title: 'Расчётная дата изготовления',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculate-needs-time" target="_blank" rel="noopener noreferrer">Расчётная дата изготовления</a> по последней операции последнего ПЗ детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-HeadRow-ProductionDelay"]'
    },
    content: {
      title: 'Просрочка изготовления, чч:мм',
      description:
        'Просрочка изготовления в часах: <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#delay-production" target="_blank" rel="noopener noreferrer">Требуемая дата готовности – Расчётная дата изготовления</a>.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-HeadRow-OrderedByProduction"]'
    },
    content: {
      title: 'Заказано по ПЗ',
      description: 'Заказанное по ПЗ количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Ordered"]'
    },
    content: {
      title: 'Заказано',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingScladTable-HeadRow-Demand"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#potrebnost-po-zakazam-sklada" target="_blank" rel="noopener noreferrer">Потребность по заказам склада</a> указанной детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-HeadRow-MinRemainingDeficit"]'
    },
    content: {
      title: 'Дефицит с учетом минимального остатка',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakaz-mo-defitsit-min-ostatok" target="_blank" rel="noopener noreferrer">Дефицит с учетом минимального остатка</a> по заказам склада на металлообработку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="MetalloworkingScladTable-HeadRow-CountOnWarehouse"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Кол-во на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-PrintColumns"]'
    },
    content: {
      title: 'Столбцы для печати',
      description: tourActionDescriptions.printFromColumnSettings
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MetalloworkingSclad-Archive"]'
    },
    content: {
      title: 'Архив',
      description:
        'Перемещение выбранной позиции в архив. Требуется выбор строки в таблице.'
    }
  }
];
